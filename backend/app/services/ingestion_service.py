import json
import logging
from datetime import datetime, timezone
from uuid import UUID, uuid4

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.db.base import Document, DocumentChunk, DocumentStatus
from app.rag.chunker import TextChunker
from app.rag.embeddings import EmbeddingService, get_embedding_service
from app.rag.parser import DocumentParseError, DocumentParser
from app.rag.vector_store import FaissVectorStore, VectorRecord, VectorStoreError
from app.schemas.document import DocumentIngestionResponse
from app.services.document_service import DocumentNotFoundError, DocumentService


logger = logging.getLogger(__name__)


class IngestionError(Exception):
    """Raised when a document cannot be ingested safely."""

    def __init__(self, message: str, status_code: int = 422) -> None:
        super().__init__(message)
        self.status_code = status_code


class IngestionService:
    def __init__(
        self,
        settings: Settings | None = None,
        parser: DocumentParser | None = None,
        embedding_service: EmbeddingService | None = None,
        vector_store: FaissVectorStore | None = None,
        document_service: DocumentService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.parser = parser or DocumentParser()
        self.chunker = TextChunker(
            chunk_size=self.settings.chunk_size,
            chunk_overlap=self.settings.chunk_overlap,
        )
        self.embedding_service = embedding_service or get_embedding_service(self.settings)
        self.vector_store = vector_store or FaissVectorStore(self.settings)
        self.document_service = document_service or DocumentService()

    def ingest_document(self, db: Session, document_id: str) -> DocumentIngestionResponse:
        document = db.get(Document, document_id)
        if document is None:
            raise DocumentNotFoundError(f"Document '{document_id}' not found.")

        if document.status == DocumentStatus.READY and document.chunks:
            logger.info("Document %s is already indexed; returning existing ingestion payload", document_id)
            return self.document_service.to_ingestion_response(document)

        logger.info("Starting ingestion for document %s", document_id)
        self._mark_processing(db, document)

        try:
            parsed = self.parser.parse(document.storage_path, document.file_extension)
            chunks = self.chunker.chunk(parsed.segments)
            if not chunks:
                raise ValueError("No extractable text was found in the document.")

            embeddings = self.embedding_service.embed_texts([chunk.text for chunk in chunks])

            self.vector_store.remove_document(document.id)
            db.execute(delete(DocumentChunk).where(DocumentChunk.document_id == document.id))
            db.flush()

            chunk_models: list[DocumentChunk] = []
            vector_records: list[VectorRecord] = []

            for chunk in chunks:
                chunk_id = str(uuid4())
                vector_id = self._build_vector_id(chunk_id)
                metadata = {
                    "start_char": chunk.start_char,
                    "end_char": chunk.end_char,
                    "char_count": len(chunk.text),
                }

                chunk_models.append(
                    DocumentChunk(
                        id=chunk_id,
                        document_id=document.id,
                        chunk_index=chunk.chunk_index,
                        vector_id=vector_id,
                        text=chunk.text,
                        page_number=chunk.page_number,
                        metadata_json=json.dumps(metadata),
                    )
                )
                vector_records.append(
                    VectorRecord(
                        vector_id=vector_id,
                        document_id=document.id,
                        chunk_id=chunk_id,
                        chunk_index=chunk.chunk_index,
                        page_number=chunk.page_number,
                    )
                )

            db.add_all(chunk_models)
            document.page_count = parsed.page_count
            document.status = DocumentStatus.READY
            document.error_message = None
            document.processed_at = datetime.now(timezone.utc)

            self.vector_store.add_embeddings(embeddings, vector_records)
            db.commit()
            db.refresh(document)

            logger.info(
                "Completed ingestion for document %s with %s chunks",
                document_id,
                len(chunk_models),
            )
            return self.document_service.to_ingestion_response(document)
        except Exception as exc:
            logger.exception("Ingestion failed for document %s", document_id)
            db.rollback()
            try:
                self.vector_store.remove_document(document.id)
            except VectorStoreError:
                logger.exception("Failed to clean vector-store state for document %s", document_id)

            normalized_error = self._normalize_error(exc)
            self._mark_failed(db, document_id, normalized_error)
            raise IngestionError(normalized_error, status_code=self._status_code_for_error(exc)) from exc

    def _mark_processing(self, db: Session, document: Document) -> None:
        document.status = DocumentStatus.PROCESSING
        document.error_message = None
        db.commit()
        db.refresh(document)

    def _mark_failed(self, db: Session, document_id: str, error_message: str) -> None:
        document = db.get(Document, document_id)
        if document is None:
            return

        document.status = DocumentStatus.FAILED
        document.error_message = error_message[:1000]
        db.commit()

    @staticmethod
    def _normalize_error(error: Exception) -> str:
        if isinstance(error, DocumentParseError):
            return str(error)
        if isinstance(error, VectorStoreError):
            return str(error)
        if isinstance(error, ValueError):
            return str(error)
        return "The document could not be ingested due to an internal processing error."

    @staticmethod
    def _status_code_for_error(error: Exception) -> int:
        if isinstance(error, (DocumentParseError, ValueError)):
            return 422
        if isinstance(error, VectorStoreError):
            return 503
        return 500

    @staticmethod
    def _build_vector_id(chunk_id: str) -> int:
        return UUID(chunk_id).int >> 65


def get_ingestion_service() -> IngestionService:
    return IngestionService()

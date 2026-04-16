from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.config import Settings, get_settings
from app.db.base import Document, DocumentChunk, DocumentStatus
from app.rag.embeddings import EmbeddingService, get_embedding_service
from app.rag.vector_store import FaissVectorStore, VectorStoreError


class NoReadyDocumentsError(Exception):
    """Raised when there are no ready documents available for retrieval."""


@dataclass(slots=True)
class RetrievalResult:
    document_id: str
    filename: str
    chunk_id: str
    chunk_index: int
    page_number: int | None
    text: str
    score: float
    vector_id: int


class RetrievalService:
    def __init__(
        self,
        settings: Settings | None = None,
        embedding_service: EmbeddingService | None = None,
        vector_store: FaissVectorStore | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.embedding_service = embedding_service or get_embedding_service(self.settings)
        self.vector_store = vector_store or FaissVectorStore(self.settings)

    def retrieve(
        self,
        db: Session,
        question: str,
        document_ids: list[str] | None = None,
        top_k: int | None = None,
    ) -> list[RetrievalResult]:
        requested_document_ids = [document_id for document_id in (document_ids or []) if document_id]
        ready_document_ids = self._get_ready_document_ids(db, requested_document_ids)
        if not ready_document_ids:
            if requested_document_ids:
                raise NoReadyDocumentsError("None of the selected documents are ready for querying.")
            raise NoReadyDocumentsError("No ready documents are available for querying.")

        effective_top_k = top_k or self.settings.retrieval_top_k
        search_size = max(effective_top_k * 4, self.settings.max_context_chunks * 4)
        query_embedding = self.embedding_service.embed_texts([question])
        vector_hits = self.vector_store.search(query_embedding, search_size)
        if not vector_hits:
            return []

        allowed_document_ids = set(ready_document_ids)
        filtered_hits = [hit for hit in vector_hits if hit.record.document_id in allowed_document_ids]
        if not filtered_hits:
            return []

        chunk_ids = [hit.record.chunk_id for hit in filtered_hits]
        statement = (
            select(DocumentChunk)
            .options(joinedload(DocumentChunk.document))
            .where(DocumentChunk.id.in_(chunk_ids))
        )
        chunk_records = db.scalars(statement).all()
        chunk_map = {chunk.id: chunk for chunk in chunk_records}

        results: list[RetrievalResult] = []
        for hit in filtered_hits:
            if hit.score < self.settings.retrieval_min_score:
                continue
            chunk = chunk_map.get(hit.record.chunk_id)
            if chunk is None or chunk.document.status != DocumentStatus.READY:
                continue

            results.append(
                RetrievalResult(
                    document_id=chunk.document_id,
                    filename=chunk.document.original_filename,
                    chunk_id=chunk.id,
                    chunk_index=chunk.chunk_index,
                    page_number=chunk.page_number,
                    text=chunk.text,
                    score=hit.score,
                    vector_id=hit.vector_id,
                )
            )

            if len(results) >= effective_top_k:
                break

        return results

    @staticmethod
    def _get_ready_document_ids(db: Session, document_ids: list[str]) -> list[str]:
        statement = select(Document.id).where(Document.status == DocumentStatus.READY)
        if document_ids:
            statement = statement.where(Document.id.in_(document_ids))
        return list(db.scalars(statement).all())


def get_retrieval_service() -> RetrievalService:
    return RetrievalService()

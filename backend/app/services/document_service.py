from fastapi import UploadFile
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.db.base import Document, DocumentChunk, DocumentStatus
from app.schemas.document import (
    DocumentChunkRead,
    DocumentCreateResponse,
    DocumentDetailResponse,
    DocumentIngestionResponse,
    DocumentListItem,
)
from app.services.storage_service import LocalFileStorageService


class DocumentNotFoundError(Exception):
    """Raised when a document record does not exist."""


class DocumentCreateError(Exception):
    """Raised when a document record cannot be persisted."""


class DocumentService:
    def __init__(self, storage_service: LocalFileStorageService | None = None) -> None:
        self.storage_service = storage_service or LocalFileStorageService()

    def create_document_from_upload(self, db: Session, upload: UploadFile) -> DocumentCreateResponse:
        stored_file = self.storage_service.save_upload(upload)

        try:
            document = Document(
                title=stored_file.original_filename,
                original_filename=stored_file.original_filename,
                stored_filename=stored_file.stored_filename,
                storage_path=stored_file.storage_path,
                content_type=stored_file.content_type,
                file_extension=stored_file.file_extension,
                size_bytes=stored_file.size_bytes,
                checksum=stored_file.checksum,
                status=DocumentStatus.UPLOADED,
            )

            db.add(document)
            db.commit()
            db.refresh(document)
        except SQLAlchemyError:
            db.rollback()
            self.storage_service.delete_file(stored_file.storage_path)
            raise DocumentCreateError("Document metadata could not be saved.") from None

        return self._to_create_response(document)

    def list_documents(self, db: Session) -> list[DocumentListItem]:
        statement = select(Document).order_by(desc(Document.created_at))
        documents = db.scalars(statement).all()
        return [self._to_list_item(document) for document in documents]

    def get_document_by_id(self, db: Session, document_id: str) -> DocumentDetailResponse:
        document = db.get(Document, document_id)
        if document is None:
            raise DocumentNotFoundError(f"Document '{document_id}' not found.")

        return self._to_detail_response(document)

    @staticmethod
    def _to_list_item(document: Document) -> DocumentListItem:
        return DocumentListItem(
            id=document.id,
            filename=document.original_filename,
            file_type=document.file_extension,
            content_type=document.content_type,
            size_bytes=document.size_bytes,
            page_count=document.page_count,
            status=document.status,
            created_at=document.created_at,
            updated_at=document.updated_at,
        )

    def _to_create_response(self, document: Document) -> DocumentCreateResponse:
        return DocumentCreateResponse(
            **self._to_list_item(document).model_dump(),
            checksum=document.checksum,
        )

    def _to_detail_response(self, document: Document) -> DocumentDetailResponse:
        return DocumentDetailResponse(
            **self._to_list_item(document).model_dump(),
            storage_path=document.storage_path,
            chunk_count=len(document.chunks),
            checksum=document.checksum,
            error_message=document.error_message,
            processed_at=document.processed_at,
        )

    def to_ingestion_response(self, document: Document) -> DocumentIngestionResponse:
        return DocumentIngestionResponse(
            **self._to_detail_response(document).model_dump(),
            chunks=[self._to_chunk_read(chunk) for chunk in document.chunks],
        )

    @staticmethod
    def _to_chunk_read(chunk: DocumentChunk) -> DocumentChunkRead:
        return DocumentChunkRead(
            id=chunk.id,
            chunk_index=chunk.chunk_index,
            page_number=chunk.page_number,
            vector_id=chunk.vector_id,
            text=chunk.text,
        )


def get_document_service() -> DocumentService:
    return DocumentService()

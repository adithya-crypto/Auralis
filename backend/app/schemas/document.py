from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.db.base import DocumentStatus


class DocumentListItem(BaseModel):
    id: str
    filename: str
    file_type: str
    content_type: str
    size_bytes: int
    page_count: int | None = None
    status: DocumentStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DocumentCreateResponse(DocumentListItem):
    checksum: str | None = None


class DocumentDetailResponse(DocumentListItem):
    storage_path: str
    chunk_count: int = 0
    checksum: str | None = None
    error_message: str | None = None
    processed_at: datetime | None = None


class DocumentChunkRead(BaseModel):
    id: str
    chunk_index: int
    page_number: int | None = None
    vector_id: int
    text: str

    model_config = ConfigDict(from_attributes=True)


class DocumentIngestionResponse(DocumentDetailResponse):
    chunks: list[DocumentChunkRead] = Field(default_factory=list)

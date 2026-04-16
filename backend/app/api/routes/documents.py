from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.db.session import get_db_session
from app.schemas.document import (
    DocumentCreateResponse,
    DocumentDetailResponse,
    DocumentIngestionResponse,
    DocumentListItem,
)
from app.services.document_service import DocumentNotFoundError, DocumentService, get_document_service
from app.services.ingestion_service import IngestionService, get_ingestion_service
from app.services.storage_service import EmptyUploadError, UnsupportedFileTypeError


router = APIRouter(prefix="/documents", tags=["documents"])

DbSession = Annotated[Session, Depends(get_db_session)]
DocumentServiceDep = Annotated[DocumentService, Depends(get_document_service)]
IngestionServiceDep = Annotated[IngestionService, Depends(get_ingestion_service)]


@router.post("/upload", response_model=DocumentCreateResponse, status_code=status.HTTP_201_CREATED)
def upload_document(
    db: DbSession,
    document_service: DocumentServiceDep,
    file: UploadFile = File(...),
) -> DocumentCreateResponse:
    try:
        return document_service.create_document_from_upload(db, file)
    except EmptyUploadError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except UnsupportedFileTypeError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("", response_model=list[DocumentListItem])
def list_documents(
    db: DbSession,
    document_service: DocumentServiceDep,
) -> list[DocumentListItem]:
    return document_service.list_documents(db)


@router.get("/{document_id}", response_model=DocumentDetailResponse)
def get_document_detail(
    document_id: str,
    db: DbSession,
    document_service: DocumentServiceDep,
) -> DocumentDetailResponse:
    try:
        return document_service.get_document_by_id(db, document_id)
    except DocumentNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/{document_id}/ingest", response_model=DocumentIngestionResponse)
def ingest_document(
    document_id: str,
    db: DbSession,
    ingestion_service: IngestionServiceDep,
) -> DocumentIngestionResponse:
    try:
        return ingestion_service.ingest_document(db, document_id)
    except DocumentNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc

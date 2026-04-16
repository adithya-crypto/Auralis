import hashlib
import re
from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.core.config import Settings, get_settings


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}


class StorageServiceError(Exception):
    """Base storage service error."""


class UnsupportedFileTypeError(StorageServiceError):
    """Raised when the uploaded file has an unsupported extension."""


class EmptyUploadError(StorageServiceError):
    """Raised when the uploaded file is missing or empty."""


@dataclass(slots=True)
class StoredFile:
    original_filename: str
    stored_filename: str
    storage_path: str
    file_extension: str
    content_type: str
    size_bytes: int
    checksum: str


class LocalFileStorageService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.uploads_dir = self.settings.uploads_dir

    def save_upload(self, upload: UploadFile) -> StoredFile:
        original_filename = (upload.filename or "").strip()
        if not original_filename:
            raise EmptyUploadError("Uploaded file is missing a filename.")

        file_extension = Path(original_filename).suffix.lower()
        if file_extension not in SUPPORTED_EXTENSIONS:
            raise UnsupportedFileTypeError(
                f"Unsupported file type '{file_extension or 'unknown'}'. "
                "Supported types: pdf, docx, txt, md."
            )

        safe_stem = self._sanitize_stem(Path(original_filename).stem)
        stored_filename = f"{safe_stem}-{uuid4().hex}{file_extension}"

        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        destination = self.uploads_dir / stored_filename

        file_bytes = upload.file.read()
        if not file_bytes:
            raise EmptyUploadError("Uploaded file is empty.")

        destination.write_bytes(file_bytes)

        return StoredFile(
            original_filename=original_filename,
            stored_filename=stored_filename,
            storage_path=str(destination.resolve()),
            file_extension=file_extension.lstrip("."),
            content_type=upload.content_type or "application/octet-stream",
            size_bytes=len(file_bytes),
            checksum=hashlib.sha256(file_bytes).hexdigest(),
        )

    @staticmethod
    def delete_file(storage_path: str) -> None:
        path = Path(storage_path)
        if path.exists():
            path.unlink()

    @staticmethod
    def _sanitize_stem(filename_stem: str) -> str:
        normalized = re.sub(r"[^A-Za-z0-9._-]+", "-", filename_stem).strip("._-")
        return normalized[:80] or "document"

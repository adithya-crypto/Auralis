import hashlib
import logging
import re
from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.core.config import Settings, get_settings


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}
READ_CHUNK_SIZE = 1024 * 1024

logger = logging.getLogger(__name__)


class StorageServiceError(Exception):
    """Base storage service error."""


class UnsupportedFileTypeError(StorageServiceError):
    """Raised when the uploaded file has an unsupported extension."""


class EmptyUploadError(StorageServiceError):
    """Raised when the uploaded file is missing or empty."""


class FileTooLargeError(StorageServiceError):
    """Raised when the uploaded file exceeds the configured size limit."""


class StorageWriteError(StorageServiceError):
    """Raised when the uploaded file cannot be persisted safely."""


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

        try:
            self.uploads_dir.mkdir(parents=True, exist_ok=True)
        except OSError as exc:
            raise StorageWriteError("Upload storage is unavailable right now.") from exc

        destination = self.uploads_dir / stored_filename
        temp_destination = destination.with_suffix(f"{destination.suffix}.part")

        size_bytes = 0
        checksum = hashlib.sha256()
        had_content = False

        try:
            upload.file.seek(0)
            with temp_destination.open("wb") as output_file:
                while True:
                    chunk = upload.file.read(READ_CHUNK_SIZE)
                    if not chunk:
                        break

                    had_content = True
                    size_bytes += len(chunk)
                    if size_bytes > self.settings.max_upload_size_bytes:
                        raise FileTooLargeError(
                            f"Uploaded file exceeds the {self.settings.max_upload_size_bytes // (1024 * 1024)} MB limit."
                        )

                    checksum.update(chunk)
                    output_file.write(chunk)

            if not had_content:
                raise EmptyUploadError("Uploaded file is empty.")

            temp_destination.replace(destination)
        except (EmptyUploadError, FileTooLargeError):
            self.delete_file(str(temp_destination))
            raise
        except OSError as exc:
            self.delete_file(str(temp_destination))
            raise StorageWriteError("The uploaded file could not be saved to disk.") from exc
        except Exception as exc:
            self.delete_file(str(temp_destination))
            raise StorageWriteError("The uploaded file could not be processed safely.") from exc
        finally:
            try:
                upload.file.close()
            except Exception:
                logger.debug("Upload file handle could not be closed cleanly", exc_info=True)

        return StoredFile(
            original_filename=original_filename,
            stored_filename=stored_filename,
            storage_path=str(destination.resolve()),
            file_extension=file_extension.lstrip("."),
            content_type=upload.content_type or "application/octet-stream",
            size_bytes=size_bytes,
            checksum=checksum.hexdigest(),
        )

    @staticmethod
    def delete_file(storage_path: str) -> None:
        path = Path(storage_path)
        try:
            if path.exists():
                path.unlink()
        except OSError:
            logger.warning("Failed to delete file at %s", storage_path, exc_info=True)

    @staticmethod
    def _sanitize_stem(filename_stem: str) -> str:
        normalized = re.sub(r"[^A-Za-z0-9._-]+", "-", filename_stem).strip("._-")
        return normalized[:80] or "document"

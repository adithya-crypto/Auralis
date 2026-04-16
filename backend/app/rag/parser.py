from dataclasses import dataclass
from pathlib import Path

from docx import Document as DocxDocument
from pypdf import PdfReader


class DocumentParseError(Exception):
    """Raised when a document cannot be parsed."""


@dataclass(slots=True)
class ParsedDocument:
    text: str
    page_count: int | None
    segments: list[tuple[str, int | None]]


class DocumentParser:
    def parse(self, file_path: str, file_type: str) -> ParsedDocument:
        path = Path(file_path)
        if not path.exists():
            raise DocumentParseError(f"Document file does not exist: {file_path}")

        normalized_type = file_type.lower()
        if normalized_type == "pdf":
            return self._parse_pdf(path)
        if normalized_type == "docx":
            return self._parse_docx(path)
        if normalized_type in {"txt", "md"}:
            return self._parse_text_file(path)

        raise DocumentParseError(f"Unsupported file type for parsing: {file_type}")

    def _parse_pdf(self, path: Path) -> ParsedDocument:
        try:
            reader = PdfReader(str(path))
            segments: list[tuple[str, int | None]] = []
            for page_index, page in enumerate(reader.pages, start=1):
                text = page.extract_text() or ""
                if text.strip():
                    segments.append((text, page_index))

            full_text = "\n\n".join(text for text, _ in segments)
            return ParsedDocument(text=full_text, page_count=len(reader.pages), segments=segments)
        except Exception as exc:
            raise DocumentParseError(f"Failed to parse PDF file: {path.name}") from exc

    def _parse_docx(self, path: Path) -> ParsedDocument:
        try:
            document = DocxDocument(path)
            paragraphs = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]
            text = "\n\n".join(paragraphs)
            return ParsedDocument(text=text, page_count=None, segments=[(text, None)] if text else [])
        except Exception as exc:
            raise DocumentParseError(f"Failed to parse DOCX file: {path.name}") from exc

    def _parse_text_file(self, path: Path) -> ParsedDocument:
        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            try:
                text = path.read_text(encoding="utf-8-sig")
            except Exception as exc:
                raise DocumentParseError(f"Failed to decode text file: {path.name}") from exc
        except Exception as exc:
            raise DocumentParseError(f"Failed to read text file: {path.name}") from exc

        normalized = text.strip()
        return ParsedDocument(text=normalized, page_count=None, segments=[(normalized, None)] if normalized else [])

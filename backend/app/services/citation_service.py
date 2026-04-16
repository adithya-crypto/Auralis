from app.schemas.chat import ChatCitation
from app.services.retrieval_service import RetrievalResult


class CitationService:
    def build_citations(self, retrieval_results: list[RetrievalResult]) -> list[ChatCitation]:
        return [
            ChatCitation(
                document_id=result.document_id,
                filename=result.filename,
                chunk_id=result.chunk_id,
                page_number=result.page_number,
                snippet=self._build_snippet(result.text),
                score=round(result.score, 4),
            )
            for result in retrieval_results
        ]

    @staticmethod
    def _build_snippet(text: str, max_length: int = 240) -> str:
        cleaned = " ".join(text.split())
        if len(cleaned) <= max_length:
            return cleaned
        return f"{cleaned[: max_length - 3].rstrip()}..."


def get_citation_service() -> CitationService:
    return CitationService()

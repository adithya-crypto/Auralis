from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.rag.vector_store import VectorStoreError
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.services.citation_service import CitationService, get_citation_service
from app.services.llm_service import LLMService, get_llm_service
from app.services.retrieval_service import NoReadyDocumentsError, RetrievalService, get_retrieval_service


class QueryServiceError(Exception):
    """Raised when the query workflow cannot be completed safely."""

    def __init__(self, message: str, status_code: int = 500) -> None:
        super().__init__(message)
        self.status_code = status_code


class QueryService:
    def __init__(
        self,
        settings: Settings | None = None,
        retrieval_service: RetrievalService | None = None,
        citation_service: CitationService | None = None,
        llm_service: LLMService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.retrieval_service = retrieval_service or get_retrieval_service()
        self.citation_service = citation_service or get_citation_service()
        self.llm_service = llm_service or get_llm_service(self.settings)

    def query(self, db: Session, request: ChatQueryRequest) -> ChatQueryResponse:
        question = request.question.strip()
        if not question:
            raise ValueError("Question must not be empty.")

        try:
            retrieval_results = self.retrieval_service.retrieve(
                db=db,
                question=question,
                document_ids=request.document_ids,
                top_k=request.top_k or self.settings.retrieval_top_k,
            )
        except VectorStoreError as exc:
            raise QueryServiceError(str(exc), status_code=503) from exc

        if not retrieval_results:
            return ChatQueryResponse(
                answer=(
                    "I could not find enough relevant grounded context in the indexed documents "
                    "to answer that question confidently."
                ),
                citations=[],
                retrieval_count=0,
                answer_mode="insufficient_context",
                provider="none",
                warning="No relevant chunks were found for the question.",
            )

        citations = self.citation_service.build_citations(retrieval_results)
        llm_answer = self.llm_service.generate_answer(question, retrieval_results[: self.settings.max_context_chunks])

        return ChatQueryResponse(
            answer=llm_answer.answer,
            citations=citations,
            retrieval_count=len(retrieval_results),
            answer_mode=llm_answer.answer_mode,
            provider=llm_answer.provider,
            warning=llm_answer.warning,
        )


def get_query_service() -> QueryService:
    return QueryService()

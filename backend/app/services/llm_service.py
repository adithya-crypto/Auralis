from dataclasses import dataclass

from app.core.config import Settings, get_settings
from app.rag.prompts import build_system_prompt, build_user_prompt
from app.services.retrieval_service import RetrievalResult


@dataclass(slots=True)
class LLMAnswer:
    answer: str
    provider: str
    answer_mode: str
    warning: str | None = None


class LLMService:
    def generate_answer(self, question: str, retrieval_results: list[RetrievalResult]) -> LLMAnswer:
        raise NotImplementedError


class StubLLMService(LLMService):
    def __init__(self, warning: str | None = None, provider_label: str = "stub") -> None:
        self.warning = warning
        self.provider_label = provider_label

    def generate_answer(self, question: str, retrieval_results: list[RetrievalResult]) -> LLMAnswer:
        _ = build_system_prompt()
        _ = build_user_prompt(question, retrieval_results)
        return LLMAnswer(
            answer=(
                "An LLM provider is not configured for answer generation. "
                "Relevant grounded citations are included, but the backend cannot synthesize a final answer yet."
            ),
            provider=self.provider_label,
            answer_mode="provider_unconfigured",
            warning=self.warning
            or "Set LLM_PROVIDER and related provider credentials to enable grounded answer generation.",
        )


def get_llm_service(settings: Settings | None = None) -> LLMService:
    app_settings = settings or get_settings()

    if app_settings.llm_provider in {"", "stub", "disabled"}:
        return StubLLMService()

    return StubLLMService(
        warning=(
            f"Configured LLM provider '{app_settings.llm_provider}' is not implemented. "
            "Falling back to stub mode."
        ),
        provider_label=app_settings.llm_provider,
    )

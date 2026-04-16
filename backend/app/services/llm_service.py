import logging
from dataclasses import dataclass

from app.core.config import Settings, get_settings
from app.rag.prompts import build_system_prompt, build_user_prompt
from app.services.retrieval_service import RetrievalResult


logger = logging.getLogger(__name__)

try:
    from openai import OpenAI
except ImportError:  # pragma: no cover - depends on optional runtime dependency
    OpenAI = None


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


class OpenAILLMService(LLMService):
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        if OpenAI is None:
            raise RuntimeError("The openai package is not installed.")
        self.client = OpenAI(
            api_key=settings.openai_api_key,
            base_url=settings.openai_base_url or None,
        )

    def generate_answer(self, question: str, retrieval_results: list[RetrievalResult]) -> LLMAnswer:
        system_prompt = build_system_prompt()
        user_prompt = build_user_prompt(question, retrieval_results)

        try:
            response = self.client.responses.create(
                model=self.settings.openai_model,
                instructions=system_prompt,
                input=user_prompt,
                temperature=self.settings.llm_temperature,
                max_output_tokens=self.settings.llm_max_output_tokens,
            )
            answer = (response.output_text or "").strip()
            if not answer:
                logger.warning("OpenAI returned an empty answer; falling back to stub message")
                return StubLLMService(
                    warning="OpenAI returned an empty answer. Falling back to safe backend response.",
                    provider_label="openai",
                ).generate_answer(question, retrieval_results)

            return LLMAnswer(
                answer=answer,
                provider="openai",
                answer_mode="grounded_generation",
                warning=None,
            )
        except Exception:
            logger.exception("OpenAI answer generation failed")
            return StubLLMService(
                warning="OpenAI request failed. Falling back to safe backend response with grounded citations only.",
                provider_label="openai",
            ).generate_answer(question, retrieval_results)


def get_llm_service(settings: Settings | None = None) -> LLMService:
    app_settings = settings or get_settings()

    if app_settings.llm_provider in {"", "stub", "disabled"}:
        return StubLLMService()

    if app_settings.llm_provider == "openai":
        if not app_settings.openai_api_key:
            return StubLLMService(
                warning="LLM_PROVIDER is set to openai but OPENAI_API_KEY is not configured.",
                provider_label="openai",
            )
        if OpenAI is None:
            return StubLLMService(
                warning="LLM_PROVIDER is set to openai but the openai Python package is not installed.",
                provider_label="openai",
            )
        return OpenAILLMService(app_settings)

    return StubLLMService(
        warning=(
            f"Configured LLM provider '{app_settings.llm_provider}' is not implemented. "
            "Falling back to stub mode."
        ),
        provider_label=app_settings.llm_provider,
    )

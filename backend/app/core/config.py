from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "Auralis Backend"
    app_env: str = "development"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    api_prefix: str = "/api"
    debug: bool = True
    log_level: str = "INFO"

    sqlite_path: Path = Field(default=BASE_DIR / "data" / "auralis.db")
    uploads_dir: Path = Field(default=BASE_DIR / "data" / "uploads")
    faiss_dir: Path = Field(default=BASE_DIR / "data" / "faiss")

    embedding_provider: str = "local-hash"
    embedding_model: str = "hash-v1"
    embedding_dimension: int = 384
    llm_provider: str = "stub"
    llm_model: str = "local-dev"
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    llm_temperature: float = 0.0

    chunk_size: int = 900
    chunk_overlap: int = 150
    retrieval_top_k: int = 5
    max_context_chunks: int = 5

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def database_url(self) -> str:
        return f"sqlite:///{self.sqlite_path}"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

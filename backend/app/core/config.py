from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator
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
    cors_origins: list[str] = Field(default=["http://localhost:3000", "http://127.0.0.1:3000"])
    cors_origin_regex: str | None = (
        r"^https?://(localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$"
    )

    sqlite_path: Path = Field(default=BASE_DIR / "data" / "auralis.db")
    uploads_dir: Path = Field(default=BASE_DIR / "data" / "uploads")
    faiss_dir: Path = Field(default=BASE_DIR / "data" / "faiss")
    max_upload_size_bytes: int = 25 * 1024 * 1024

    embedding_provider: str = "local-hash"
    embedding_model: str = "hash-v1"
    embedding_dimension: int = 384
    llm_provider: str = "stub"
    llm_model: str = "local-dev"
    openai_api_key: str | None = None
    openai_base_url: str | None = None
    openai_model: str = "gpt-4.1-mini"
    llm_temperature: float = 0.0
    llm_max_output_tokens: int = 400

    chunk_size: int = 900
    chunk_overlap: int = 150
    retrieval_top_k: int = 5
    max_context_chunks: int = 5
    retrieval_min_score: float = 0.05

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @field_validator("cors_origin_regex", mode="before")
    @classmethod
    def normalize_optional_string(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @property
    def database_url(self) -> str:
        return f"sqlite:///{self.sqlite_path}"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()

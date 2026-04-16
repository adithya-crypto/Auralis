import os
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

os.environ["APP_ENV"] = "test"
os.environ["DEBUG"] = "true"
os.environ["LLM_PROVIDER"] = "stub"

from app.api.routes import health as health_route
from app.api.routes.chat import get_query_service
from app.api.routes.documents import get_document_service, get_ingestion_service
from app.core.config import Settings
from app.db.base import Base
from app.db.session import get_db_session
from app.main import create_app
from app.services.document_service import DocumentService
from app.services.ingestion_service import IngestionService
from app.services.query_service import QueryService
from app.services.storage_service import LocalFileStorageService


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    return Settings(
        sqlite_path=tmp_path / "test.db",
        uploads_dir=tmp_path / "uploads",
        faiss_dir=tmp_path / "faiss",
        llm_provider="stub",
        max_upload_size_bytes=1024,
        retrieval_min_score=-1.0,
        cors_origin_regex=None,
    )


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch, test_settings: Settings) -> Generator[TestClient, None, None]:
    engine = create_engine(
        test_settings.database_url,
        connect_args={"check_same_thread": False},
        future=True,
    )
    TestingSessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False, class_=Session)
    Base.metadata.create_all(bind=engine)

    import app.main as main_module

    monkeypatch.setattr(main_module, "get_settings", lambda: test_settings)
    monkeypatch.setattr(main_module, "engine", engine)
    monkeypatch.setattr(health_route, "get_settings", lambda: test_settings)
    monkeypatch.setattr(health_route, "SessionLocal", TestingSessionLocal)

    app = create_app()

    def override_db_session() -> Generator[Session, None, None]:
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db_session] = override_db_session
    app.dependency_overrides[get_document_service] = lambda: DocumentService(LocalFileStorageService(test_settings))
    app.dependency_overrides[get_ingestion_service] = lambda: IngestionService(settings=test_settings)
    app.dependency_overrides[get_query_service] = lambda: QueryService(settings=test_settings)

    with TestClient(app) as test_client:
        yield test_client

    engine.dispose()

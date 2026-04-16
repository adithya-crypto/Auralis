from app.schemas.chat import ChatQueryRequest
from app.services.query_service import QueryService
from app.services.retrieval_service import RetrievalResult


def test_health_endpoint(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_document_upload_list_detail_and_ingest_flow(client):
    upload_response = client.post(
        "/api/documents/upload",
        files={"file": ("sample.txt", b"Auralis supports grounded retrieval over uploaded text files.", "text/plain")},
    )

    assert upload_response.status_code == 201
    uploaded = upload_response.json()
    assert uploaded["filename"] == "sample.txt"
    assert uploaded["status"] == "uploaded"

    list_response = client.get("/api/documents")
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    detail_response = client.get(f"/api/documents/{uploaded['id']}")
    assert detail_response.status_code == 200
    assert detail_response.json()["status"] == "uploaded"

    ingest_response = client.post(f"/api/documents/{uploaded['id']}/ingest")
    assert ingest_response.status_code == 200
    ingested = ingest_response.json()
    assert ingested["status"] == "ready"
    assert ingested["chunk_count"] >= 1


def test_upload_rejects_unsupported_files(client):
    response = client.post(
        "/api/documents/upload",
        files={"file": ("malware.exe", b"nope", "application/octet-stream")},
    )

    assert response.status_code == 400
    assert "Unsupported file type" in response.json()["detail"]


def test_upload_rejects_empty_files(client):
    response = client.post(
        "/api/documents/upload",
        files={"file": ("empty.txt", b"", "text/plain")},
    )

    assert response.status_code == 400
    assert "empty" in response.json()["detail"].lower()


def test_upload_rejects_files_over_size_limit(client):
    response = client.post(
        "/api/documents/upload",
        files={"file": ("large.txt", b"x" * 2048, "text/plain")},
    )

    assert response.status_code == 413
    assert "limit" in response.json()["detail"].lower()


def test_ingest_nonexistent_document_returns_404(client):
    response = client.post("/api/documents/does-not-exist/ingest")

    assert response.status_code == 404


def test_query_requires_ready_documents(client):
    response = client.post("/api/chat/query", json={"question": "What is in the document?"})

    assert response.status_code == 409
    assert "ready documents" in response.json()["detail"].lower()


def test_query_endpoint_returns_safe_response_when_provider_is_unconfigured(client):
    upload_response = client.post(
        "/api/documents/upload",
        files={"file": ("facts.txt", b"Auralis uses FastAPI, SQLite, and FAISS for local-first RAG.", "text/plain")},
    )
    document_id = upload_response.json()["id"]
    ingest_response = client.post(f"/api/documents/{document_id}/ingest")
    assert ingest_response.status_code == 200

    query_response = client.post(
        "/api/chat/query",
        json={
            "question": "Which of these technologies are mentioned: FastAPI, SQLite, and FAISS?",
            "document_ids": [document_id],
            "top_k": 3,
        },
    )

    assert query_response.status_code == 200
    payload = query_response.json()
    assert payload["answer_mode"] in {"provider_unconfigured", "insufficient_context"}


def test_query_service_returns_citations_when_provider_is_unconfigured(test_settings):
    class FakeRetrievalService:
        def retrieve(self, db, question, document_ids=None, top_k=None):
            return [
                RetrievalResult(
                    document_id="doc-1",
                    filename="facts.txt",
                    chunk_id="chunk-1",
                    chunk_index=0,
                    page_number=1,
                    text="Auralis uses FastAPI, SQLite, and FAISS for local-first RAG.",
                    score=0.92,
                    vector_id=1,
                )
            ]

    query_result = QueryService(settings=test_settings, retrieval_service=FakeRetrievalService()).query(
        db=None,
        request=ChatQueryRequest(
            question="Which of these technologies are mentioned: FastAPI, SQLite, and FAISS?",
            document_ids=["doc-1"],
            top_k=3,
        ),
    )

    assert query_result.retrieval_count == 1
    assert len(query_result.citations) == 1
    assert query_result.answer_mode == "provider_unconfigured"


def test_query_with_unready_document_filter_returns_conflict(client):
    upload_response = client.post(
        "/api/documents/upload",
        files={"file": ("draft.txt", b"Not ingested yet.", "text/plain")},
    )
    document_id = upload_response.json()["id"]

    query_response = client.post(
        "/api/chat/query",
        json={
            "question": "Can you answer from this file?",
            "document_ids": [document_id],
        },
    )

    assert query_response.status_code == 409
    assert "selected documents" in query_response.json()["detail"].lower()

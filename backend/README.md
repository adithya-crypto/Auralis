# Auralis Backend

FastAPI backend for the Auralis document Q&A product.

## What It Does

- Health check endpoint
- Document upload and metadata persistence
- Local file storage under `backend/data/uploads`
- Ingestion pipeline for `pdf`, `docx`, `txt`, and `md`
- Chunk persistence in SQLite
- Local FAISS indexing
- Grounded chat query endpoint with citations
- Optional OpenAI-backed answer generation with safe fallback

## Tech Stack

- FastAPI
- SQLAlchemy
- SQLite
- FAISS
- Local filesystem storage
- Pydantic settings

## Local Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Environment Variables

The backend reads environment variables from `backend/.env`.

Minimum local configuration:

```env
LLM_PROVIDER=stub
```

OpenAI configuration:

```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-5.4
LLM_TEMPERATURE=0.0
LLM_MAX_OUTPUT_TOKENS=500
```

Use [`.env.example`](./.env.example) as the source of truth for supported settings.

## Run Commands

Development server:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Health check:

```bash
curl http://127.0.0.1:8000/api/health
```

## API Endpoints

- `GET /api/health`
- `POST /api/documents/upload`
- `GET /api/documents`
- `GET /api/documents/{document_id}`
- `POST /api/documents/{document_id}/ingest`
- `POST /api/chat/query`

## Persistence Model

This backend is currently **local-first**:

- SQLite metadata lives on disk
- uploaded files live on disk
- FAISS index files live on disk

This is correct for local development, but it is **not safe for ephemeral hosting** where the filesystem resets between deploys or restarts.

### Deployment Implications

These parts will break or lose data on free-tier ephemeral platforms unless replaced:

- `backend/data/auralis.db`
- `backend/data/uploads/*`
- `backend/data/faiss/*`

For deployment, move these to persistent storage:

- managed database instead of SQLite on local disk
- object storage instead of local uploads
- persistent vector store or persistent mounted disk for FAISS artifacts

## Health Check Expectations

`GET /api/health` should return HTTP `200` with a JSON payload similar to:

```json
{
  "status": "ok",
  "service": "Auralis Backend",
  "environment": "development",
  "database": "ok"
}
```

## Notes

- `.env` is intentionally ignored and must never be committed.
- Directories for uploads, FAISS, and the SQLite parent path are created automatically at startup.
- When no LLM provider is configured, query responses still return grounded citations and an honest fallback answer.

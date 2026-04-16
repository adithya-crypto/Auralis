from pydantic import BaseModel, Field


class ChatQueryRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    document_ids: list[str] = Field(default_factory=list)
    top_k: int | None = Field(default=None, ge=1, le=20)


class ChatCitation(BaseModel):
    document_id: str
    filename: str
    chunk_id: str
    page_number: int | None = None
    snippet: str
    score: float


class ChatQueryResponse(BaseModel):
    answer: str
    citations: list[ChatCitation] = Field(default_factory=list)
    retrieval_count: int = 0
    answer_mode: str
    provider: str
    warning: str | None = None

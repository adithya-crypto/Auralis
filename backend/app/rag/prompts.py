from app.services.retrieval_service import RetrievalResult


def build_system_prompt() -> str:
    return (
        "You are Auralis, a grounded document question-answering assistant. "
        "Answer using only the provided context excerpts. "
        "Do not fabricate facts. "
        "Do not rely on outside knowledge. "
        "If the context is insufficient, say that you cannot determine the answer confidently from the provided documents. "
        "Do not claim certainty when the retrieval evidence is weak or ambiguous."
    )


def build_user_prompt(question: str, retrieval_results: list[RetrievalResult]) -> str:
    context_blocks: list[str] = []
    for index, result in enumerate(retrieval_results, start=1):
        location = f"page {result.page_number}" if result.page_number is not None else "page unknown"
        context_blocks.append(
            f"[Source {index}] file={result.filename} | document_id={result.document_id} | "
            f"chunk_id={result.chunk_id} | {location} | score={result.score:.4f}\n"
            f"{result.text}"
        )

    joined_context = "\n\n".join(context_blocks)
    return (
        f"Question:\n{question}\n\n"
        f"Context:\n{joined_context}\n\n"
        "Provide a concise grounded answer based only on the context above. "
        "If the context is incomplete or ambiguous, state that clearly. "
        "Do not invent missing details."
    )

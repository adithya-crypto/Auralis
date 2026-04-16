from dataclasses import dataclass


@dataclass(slots=True)
class ChunkCandidate:
    chunk_index: int
    text: str
    page_number: int | None
    start_char: int
    end_char: int


class TextChunker:
    def __init__(self, chunk_size: int = 900, chunk_overlap: int = 150) -> None:
        if chunk_size <= 0:
            raise ValueError("chunk_size must be positive")
        if chunk_overlap < 0:
            raise ValueError("chunk_overlap cannot be negative")
        if chunk_overlap >= chunk_size:
            raise ValueError("chunk_overlap must be smaller than chunk_size")

        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def chunk(self, segments: list[tuple[str, int | None]]) -> list[ChunkCandidate]:
        chunks: list[ChunkCandidate] = []
        chunk_index = 0

        for segment_text, page_number in segments:
            normalized = self._normalize_text(segment_text)
            if not normalized:
                continue

            start = 0
            while start < len(normalized):
                end = min(start + self.chunk_size, len(normalized))
                if end < len(normalized):
                    split_at = normalized.rfind(" ", start, end)
                    if split_at > start + 100:
                        end = split_at

                text = normalized[start:end].strip()
                if text:
                    chunks.append(
                        ChunkCandidate(
                            chunk_index=chunk_index,
                            text=text,
                            page_number=page_number,
                            start_char=start,
                            end_char=end,
                        )
                    )
                    chunk_index += 1

                if end >= len(normalized):
                    break

                start = max(end - self.chunk_overlap, 0)

        return chunks

    @staticmethod
    def _normalize_text(text: str) -> str:
        return " ".join(text.split())

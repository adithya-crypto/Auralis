import hashlib
from abc import ABC, abstractmethod

import numpy as np

from app.core.config import Settings, get_settings


class EmbeddingService(ABC):
    @abstractmethod
    def embed_texts(self, texts: list[str]) -> np.ndarray:
        """Return a 2D float32 array of embeddings."""


class LocalHashEmbeddingService(EmbeddingService):
    def __init__(self, dimension: int) -> None:
        self.dimension = dimension

    def embed_texts(self, texts: list[str]) -> np.ndarray:
        if not texts:
            return np.zeros((0, self.dimension), dtype=np.float32)

        vectors = np.zeros((len(texts), self.dimension), dtype=np.float32)

        for row_index, text in enumerate(texts):
            tokens = text.lower().split()
            if not tokens:
                continue

            for token in tokens:
                digest = hashlib.sha256(token.encode("utf-8")).digest()
                bucket = int.from_bytes(digest[:8], "big") % self.dimension
                sign = 1.0 if digest[8] % 2 == 0 else -1.0
                vectors[row_index, bucket] += sign

            norm = np.linalg.norm(vectors[row_index])
            if norm > 0:
                vectors[row_index] /= norm

        return vectors


def get_embedding_service(settings: Settings | None = None) -> EmbeddingService:
    app_settings = settings or get_settings()

    if app_settings.embedding_provider == "local-hash":
        return LocalHashEmbeddingService(dimension=app_settings.embedding_dimension)

    raise ValueError(f"Unsupported embedding provider: {app_settings.embedding_provider}")

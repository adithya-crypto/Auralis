import json
from dataclasses import asdict, dataclass
from pathlib import Path

import faiss
import numpy as np

from app.core.config import Settings, get_settings


@dataclass(slots=True)
class VectorRecord:
    vector_id: int
    document_id: str
    chunk_id: str
    chunk_index: int
    page_number: int | None


@dataclass(slots=True)
class VectorSearchHit:
    vector_id: int
    score: float
    record: VectorRecord


class FaissVectorStore:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.dimension = self.settings.embedding_dimension
        self.storage_dir = self.settings.faiss_dir
        self.index_path = self.storage_dir / "document_chunks.index"
        self.metadata_path = self.storage_dir / "document_chunks.meta.json"

    def add_embeddings(self, embeddings: np.ndarray, records: list[VectorRecord]) -> None:
        if len(records) == 0:
            return

        self.storage_dir.mkdir(parents=True, exist_ok=True)

        index = self._load_index()
        metadata = self._load_metadata()

        ids = np.array([record.vector_id for record in records], dtype=np.int64)
        vectors = np.asarray(embeddings, dtype=np.float32)

        index.add_with_ids(vectors, ids)

        for record in records:
            metadata[str(record.vector_id)] = asdict(record)

        self._save_index(index)
        self._save_metadata(metadata)

    def search(self, query_embedding: np.ndarray, top_k: int) -> list[VectorSearchHit]:
        metadata = self._load_metadata()
        if top_k <= 0 or not metadata:
            return []

        index = self._load_index()
        if getattr(index, "ntotal", 0) == 0:
            return []

        vector = np.asarray(query_embedding, dtype=np.float32)
        if vector.ndim == 1:
            vector = np.expand_dims(vector, axis=0)

        distances, ids = index.search(vector, top_k)
        hits: list[VectorSearchHit] = []

        for score, vector_id in zip(distances[0], ids[0], strict=False):
            if int(vector_id) == -1:
                continue

            record_data = metadata.get(str(int(vector_id)))
            if not record_data:
                continue

            hits.append(
                VectorSearchHit(
                    vector_id=int(vector_id),
                    score=float(score),
                    record=VectorRecord(**record_data),
                )
            )

        return hits

    def remove_document(self, document_id: str) -> None:
        index = self._load_index()
        metadata = self._load_metadata()

        ids_to_remove = [
            int(vector_id)
            for vector_id, record in metadata.items()
            if record["document_id"] == document_id
        ]
        if ids_to_remove:
            index.remove_ids(np.array(ids_to_remove, dtype=np.int64))
            for vector_id in ids_to_remove:
                metadata.pop(str(vector_id), None)

            self._save_index(index)
            self._save_metadata(metadata)

    def _load_index(self) -> faiss.IndexIDMap2:
        if self.index_path.exists():
            return faiss.read_index(str(self.index_path))

        base_index = faiss.IndexFlatIP(self.dimension)
        return faiss.IndexIDMap2(base_index)

    def _save_index(self, index: faiss.IndexIDMap2) -> None:
        faiss.write_index(index, str(self.index_path))

    def _load_metadata(self) -> dict[str, dict]:
        if not self.metadata_path.exists():
            return {}
        return json.loads(self.metadata_path.read_text(encoding="utf-8"))

    def _save_metadata(self, metadata: dict[str, dict]) -> None:
        self.metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

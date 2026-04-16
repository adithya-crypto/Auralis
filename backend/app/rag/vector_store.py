import json
import logging
from dataclasses import asdict, dataclass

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


class VectorStoreError(Exception):
    """Raised when the persisted vector index cannot be read or written safely."""


logger = logging.getLogger(__name__)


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

        try:
            index.add_with_ids(vectors, ids)
        except Exception as exc:
            raise VectorStoreError("Vector embeddings could not be added to the FAISS index.") from exc

        for record in records:
            metadata[str(record.vector_id)] = asdict(record)

        self._save_index(index)
        self._save_metadata(metadata)

    def search(self, query_embedding: np.ndarray, top_k: int) -> list[VectorSearchHit]:
        metadata = self._load_metadata()
        if top_k <= 0 or not metadata:
            return []

        index = self._load_index()
        self._ensure_index_metadata_consistency(index, metadata)
        if getattr(index, "ntotal", 0) == 0:
            return []

        vector = np.asarray(query_embedding, dtype=np.float32)
        if vector.ndim == 1:
            vector = np.expand_dims(vector, axis=0)

        try:
            distances, ids = index.search(vector, top_k)
        except Exception as exc:
            raise VectorStoreError("Vector search could not be completed.") from exc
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
        self._ensure_index_metadata_consistency(index, metadata)

        ids_to_remove = [
            int(vector_id)
            for vector_id, record in metadata.items()
            if record["document_id"] == document_id
        ]
        if ids_to_remove:
            try:
                index.remove_ids(np.array(ids_to_remove, dtype=np.int64))
            except Exception as exc:
                raise VectorStoreError("Document vectors could not be removed from the FAISS index.") from exc
            for vector_id in ids_to_remove:
                metadata.pop(str(vector_id), None)

            self._save_index(index)
            self._save_metadata(metadata)

    def _load_index(self) -> faiss.IndexIDMap2:
        if self.index_path.exists():
            try:
                return faiss.read_index(str(self.index_path))
            except Exception as exc:
                raise VectorStoreError("The persisted FAISS index could not be read.") from exc

        base_index = faiss.IndexFlatIP(self.dimension)
        return faiss.IndexIDMap2(base_index)

    def _save_index(self, index: faiss.IndexIDMap2) -> None:
        try:
            faiss.write_index(index, str(self.index_path))
        except Exception as exc:
            raise VectorStoreError("The FAISS index could not be saved.") from exc

    def _load_metadata(self) -> dict[str, dict]:
        if not self.metadata_path.exists():
            if self.index_path.exists():
                raise VectorStoreError("The vector index metadata file is missing.")
            return {}
        try:
            return json.loads(self.metadata_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise VectorStoreError("The vector index metadata file is corrupted.") from exc
        except OSError as exc:
            raise VectorStoreError("The vector index metadata file could not be read.") from exc

    def _save_metadata(self, metadata: dict[str, dict]) -> None:
        try:
            self.metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
        except OSError as exc:
            raise VectorStoreError("The vector index metadata file could not be saved.") from exc

    def _ensure_index_metadata_consistency(self, index: faiss.IndexIDMap2, metadata: dict[str, dict]) -> None:
        if getattr(index, "ntotal", 0) == 0:
            if metadata:
                raise VectorStoreError("The vector index metadata is out of sync with the FAISS index.")
            return

        if not metadata:
            raise VectorStoreError("The vector index metadata is out of sync with the FAISS index.")

        if len(metadata) < getattr(index, "ntotal", 0):
            logger.warning("FAISS metadata count is smaller than the index total; retrieval quality may degrade.")

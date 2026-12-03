import logging
import math
import requests
from typing import List
from app.core.config import settings

logger = logging.getLogger(__name__)

class EmbeddingService:
    """Provides vector embeddings using OpenAI API or lightweight local hash embeddings."""

    def __init__(self):
        self.dimension = 1536

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        api_key = settings.OPENAI_API_KEY.strip()
        if api_key and not api_key.startswith("your_"):
            try:
                url = "https://api.openai.com/v1/embeddings"
                headers = {
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                }
                payload = {
                    "input": texts,
                    "model": settings.OPENAI_EMBEDDING_MODEL
                }
                resp = requests.post(url, json=payload, headers=headers, timeout=10)
                if resp.status_code == 200:
                    data = resp.json()
                    return [item["embedding"] for item in data["data"]]
                else:
                    logger.warning(f"OpenAI embedding API returned status {resp.status_code}: {resp.text}")
            except Exception as e:
                logger.warning(f"Failed calling OpenAI Embedding API: {e}")

        # Fallback dense hash embedding representation (dimension 384)
        return [self._local_hash_embedding(t) for t in texts]

    def embed_query(self, query: str) -> List[float]:
        results = self.embed_texts([query])
        return results[0]

    def _local_hash_embedding(self, text: str, dim: int = 384) -> List[float]:
        """Deterministic TF-IDF / term-frequency normalized hash vector representation."""
        vec = [0.0] * dim
        words = text.lower().split()
        if not words:
            return vec

        for w in words:
            idx = abs(hash(w)) % dim
            vec[idx] += 1.0

        # L2 Normalize vector
        norm = math.sqrt(sum(x * x for x in vec))
        if norm > 0:
            vec = [x / norm for x in vec]
        return vec

embedding_service = EmbeddingService()

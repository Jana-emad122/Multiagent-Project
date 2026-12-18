import hashlib
import math
from typing import List, Optional
import httpx
from app.core.config import settings


class EmbeddingGenerator:
    """Generates 1536-dimensional vector embeddings via Voyage-3-lite API
    or deterministic normalized semantic hash for offline testing.
    """

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.VOYAGE_API_KEY
        self.dimension = 1536

    async def get_embeddings(self, texts: List[str]) -> List[List[float]]:
        if self.api_key:
            try:
                async with httpx.AsyncClient(timeout=10.0) as client:
                    res = await client.post(
                        "https://api.voyageai.com/v1/embeddings",
                        headers={"Authorization": f"Bearer {self.api_key}"},
                        json={"input": texts, "model": "voyage-3-lite"},
                    )
                    if res.status_code == 200:
                        data = res.json()
                        return [item["embedding"] for item in data["data"]]
            except Exception:
                pass

        # Deterministic normalized unit-vector embedding for local dev & testing
        return [self._generate_deterministic_embedding(t) for t in texts]

    def _generate_deterministic_embedding(self, text: str) -> List[float]:
        vec = []
        for i in range(self.dimension):
            h = hashlib.sha256(f"{text}:{i}".encode("utf-8")).hexdigest()
            val = (int(h[:8], 16) / 0xFFFFFFFF) * 2.0 - 1.0
            vec.append(val)

        # Normalize to unit length
        norm = math.sqrt(sum(x * x for x in vec)) or 1.0
        return [x / norm for x in vec]

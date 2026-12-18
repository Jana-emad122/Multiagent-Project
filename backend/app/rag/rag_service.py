import json
from typing import Any, Dict, List, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.db.models.user import KnowledgeChunk, KnowledgeDocument
from app.rag.chunker import SemanticChunker
from app.rag.embeddings import EmbeddingGenerator
from app.rag.retriever import HybridRetriever
from app.rag.service_interface import BaseRAGService, set_rag_service
from app.schemas.schemas import KnowledgeSearchResponse


class FullRAGService(BaseRAGService):
    """Production RAG service: chunking → embedding → hybrid retrieval."""

    def __init__(self):
        self.chunker = SemanticChunker()
        self.embedder = EmbeddingGenerator()

    async def search(
        self,
        query: str,
        department: Optional[str] = None,
        doc_type: Optional[str] = None,
        top_k: int = 5,
    ) -> KnowledgeSearchResponse:
        async with AsyncSessionLocal() as db:
            retriever = HybridRetriever(db)
            results = await retriever.retrieve(
                query=query,
                department=department,
                doc_type=doc_type,
                top_k=top_k,
            )
        return KnowledgeSearchResponse(
            query=query,
            results=results,
            total_found=len(results),
        )

    async def ingest_document(
        self,
        document_id: str,
        content: str,
        metadata: Dict[str, Any],
    ) -> int:
        chunks_data = self.chunker.chunk_text(content, metadata)
        if not chunks_data:
            return 0

        texts = [c["content"] for c in chunks_data]
        embeddings = await self.embedder.get_embeddings(texts)

        async with AsyncSessionLocal() as db:
            for idx, (c_data, emb) in enumerate(zip(chunks_data, embeddings)):
                chunk_record = KnowledgeChunk(
                    document_id=document_id,
                    chunk_index=idx,
                    content=c_data["content"],
                    # Store embedding as JSON text (actual model column name)
                    embedding_json=json.dumps(emb),
                )
                db.add(chunk_record)
            await db.commit()

        return len(chunks_data)


# Instantiate and register as the active RAG service
active_rag_service = FullRAGService()
set_rag_service(active_rag_service)

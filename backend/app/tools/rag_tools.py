from typing import Any, Dict, List, Optional
from app.rag.service_interface import get_rag_service


class RAGTools:
    """Tools for retrieving official institutional knowledge, prerequisite policies,
    and generating citations."""

    @staticmethod
    async def search_knowledge_base(
        query: str,
        department: Optional[str] = None,
        top_k: int = 5,
    ) -> Dict[str, Any]:
        rag_service = get_rag_service()
        response = await rag_service.search(query=query, department=department, top_k=top_k)

        citations = []
        for r in response.results:
            citations.append(
                {
                    "document_id": r.document_id,
                    "document_title": r.document_title,
                    "snippet": r.content,
                    "confidence": r.similarity_score,
                }
            )

        return {
            "query": query,
            "citations": citations,
            "raw_chunks": [r.model_dump() for r in response.results],
        }

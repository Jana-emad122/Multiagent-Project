from typing import Any, Dict
from app.tools.rag_tools import RAGTools


class RAGKnowledgeAgent:
    """Agent responsible for grounded answers from official institutional documents with citations."""

    async def execute(self, query: str) -> Dict[str, Any]:
        result = await RAGTools.search_knowledge_base(query=query)
        citations = result.get("citations", [])
        return {
            "status": "completed",
            "citations": citations,
            "grounding_confidence": 0.94 if citations else 0.5,
            "source_type": "institutional_verified" if citations else "general_ai",
        }

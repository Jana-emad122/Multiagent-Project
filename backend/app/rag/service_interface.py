from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional


class BaseRAGService(ABC):
    """Base interface for RAG services."""

    @abstractmethod
    async def search(
        self,
        query: str,
        department: Optional[str] = None,
        doc_type: Optional[str] = None,
        top_k: int = 5,
    ) -> Any:
        """Return a KnowledgeSearchResponse (or compatible object)."""
        pass

    @abstractmethod
    async def ingest_document(
        self,
        document_id: str,
        content: str,
        metadata: Dict[str, Any],
    ) -> int:
        """Ingest a document and return the number of chunks created."""
        pass


class MockRAGService(BaseRAGService):
    """Simple mock RAG service for development and testing."""

    async def search(
        self,
        query: str,
        department: Optional[str] = None,
        doc_type: Optional[str] = None,
        top_k: int = 5,
    ) -> Any:
        from app.schemas.schemas import KnowledgeSearchResponse
        return KnowledgeSearchResponse(query=query, results=[], total_found=0)

    async def ingest_document(
        self,
        document_id: str,
        content: str,
        metadata: Dict[str, Any],
    ) -> int:
        return 0


_active_rag_service: BaseRAGService = MockRAGService()


def get_rag_service() -> BaseRAGService:
    return _active_rag_service


def set_rag_service(service: BaseRAGService) -> None:
    global _active_rag_service
    _active_rag_service = service

from abc import ABC, abstractmethod
from typing import AsyncGenerator, Optional


class BaseOrchestrator(ABC):

    @abstractmethod
    async def execute_stream(
        self,
        student_id: str,
        goal: str,
        conversation_id: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        pass


class MockOrchestrator(BaseOrchestrator):

    async def execute_stream(
        self,
        student_id: str,
        goal: str,
        conversation_id: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        yield f"event: progress\ndata: {{\"status\":\"completed\",\"message\":\"Mock orchestrator\"}}\n\n"


_active_orchestrator: Optional[BaseOrchestrator] = None


def set_orchestrator(orchestrator: BaseOrchestrator):
    global _active_orchestrator
    _active_orchestrator = orchestrator


def get_orchestrator() -> BaseOrchestrator:
    if _active_orchestrator is None:
        raise RuntimeError("Orchestrator has not been initialized")
    return _active_orchestrator
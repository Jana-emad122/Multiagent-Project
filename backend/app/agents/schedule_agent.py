from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.tools.schedule_tools import ScheduleTools


class ScheduleAgent:
    """Agent responsible for deterministic schedule packing and workload feasibility check."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def execute(
        self,
        student_id: str,
        availability: Dict[str, Any],
        milestones: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        deadlines = await ScheduleTools.get_deadlines(student_id, self.db)
        packed_result = ScheduleTools.create_schedule(
            availability=availability,
            milestones=milestones,
            deadlines=deadlines,
        )

        return {
            "status": "completed",
            "schedule_proposal": packed_result,
            "feasibility_score": packed_result.get("feasibility_score", 1.0),
            "conflicts": packed_result.get("conflicts", []),
        }

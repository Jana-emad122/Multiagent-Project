from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.tools.career_tools import CareerTools


class CareerAgent:
    """Agent responsible for CV analysis, internship ranking, and application planning."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def execute(
        self,
        student_context: Dict[str, Any],
        opportunities: List[Dict[str, Any]],
        cv_text: Optional[str] = None,
    ) -> Dict[str, Any]:
        skills = student_context.get("skills", [])
        matched = CareerTools.match_student_to_job(skills, opportunities)

        cv_feedback = None
        if cv_text:
            cv_feedback = CareerTools.analyze_cv_text(cv_text)

        return {
            "status": "completed",
            "matched_opportunities": matched,
            "cv_feedback": cv_feedback,
        }

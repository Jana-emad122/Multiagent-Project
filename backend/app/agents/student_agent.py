from typing import Any, Dict, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.tools.student_tools import StudentTools


class StudentAgent:
    """Agent responsible for managing and providing student profile context."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def execute(self, student_id: str, message: Optional[str] = None) -> Dict[str, Any]:
        profile = await StudentTools.get_student_profile(student_id, self.db)
        if not profile:
            profile = {
                "id": student_id,
                "degree_program": "Computer Science",
                "year": 3,
                "skills": [{"name": "Python", "level": "intermediate"}],
                "interests": ["Artificial Intelligence", "Software Engineering"],
                "goals": ["Learn Machine Learning", "Get Summer Internship"],
                "availability": {"weekly_study_hours": 15, "preferred_times": ["evening"]},
                "learning_prefs": {"pace": "moderate", "language": "en"},
            }

        inferred_prefs = {}
        if message:
            inferred_prefs = StudentTools.infer_preference_from_message(message)

        return {
            "status": "completed",
            "student_context": profile,
            "inferred_preferences": inferred_prefs,
        }

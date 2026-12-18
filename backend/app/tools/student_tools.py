from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models.user import StudentProfile


class StudentTools:
    """Tools for reading and updating student profiles and preferences."""

    @staticmethod
    async def get_student_profile(student_id: str, db: AsyncSession) -> Optional[Dict[str, Any]]:
        result = await db.execute(select(StudentProfile).where(StudentProfile.id == student_id))
        profile = result.scalar_one_or_none()
        if not profile:
            return None
        return {
            "id": profile.id,
            "user_id": profile.user_id,
            "degree_program": profile.degree_program,
            "year": profile.year,
            "skills": profile.skills or [],
            "interests": profile.interests or [],
            "goals": profile.goals or [],
            "availability": profile.availability or {},
            "learning_prefs": profile.learning_prefs or {},
        }

    @staticmethod
    async def update_student_profile(student_id: str, updates: Dict[str, Any], db: AsyncSession) -> bool:
        result = await db.execute(select(StudentProfile).where(StudentProfile.id == student_id))
        profile = result.scalar_one_or_none()
        if not profile:
            return False

        for k, v in updates.items():
            if hasattr(profile, k):
                setattr(profile, k, v)
        await db.commit()
        return True

    @staticmethod
    def infer_preference_from_message(message: str) -> Dict[str, Any]:
        """Extracts structured preference signals from natural language message."""
        msg_lower = message.lower()
        extracted: Dict[str, Any] = {}

        if "evening" in msg_lower or "night" in msg_lower:
            extracted["preferred_time"] = "evening"
        elif "morning" in msg_lower:
            extracted["preferred_time"] = "morning"

        if "video" in msg_lower or "youtube" in msg_lower:
            extracted["format"] = "video"
        elif "book" in msg_lower or "reading" in msg_lower:
            extracted["format"] = "reading"

        if "arabic" in msg_lower or "عربي" in message:
            extracted["language"] = "ar"

        return extracted

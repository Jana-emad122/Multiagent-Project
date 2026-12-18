from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models.user import CareerOpportunity


class CareerTools:

    @staticmethod
    async def get_opportunities(
        db: AsyncSession,
        limit: int = 10,
    ) -> List[Dict[str, Any]]:
        result = await db.execute(
            select(CareerOpportunity).limit(limit)
        )
        opportunities = result.scalars().all()
        return [
            {
                "id": opportunity.id,
                "title": getattr(opportunity, "title", ""),
                "company": getattr(opportunity, "company", ""),
                "description": getattr(opportunity, "description", ""),
                "url": getattr(opportunity, "url", None),
            }
            for opportunity in opportunities
        ]

    @staticmethod
    def match_student_to_job(
        skills: List[Any],
        opportunities: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """Match a list of skills (strings or dicts) against job opportunities."""
        # Normalise skills to a set of lowercase strings
        skill_set: set[str] = set()
        for s in skills:
            if isinstance(s, dict):
                name = s.get("name", "")
            else:
                name = str(s)
            if name:
                skill_set.add(name.lower())

        matched = []
        for opportunity in opportunities:
            text = (
                f"{opportunity.get('title', '')} "
                f"{opportunity.get('description', '')}"
            ).lower()

            matched_skills = [skill for skill in skill_set if skill and skill in text]
            score = min(100, len(matched_skills) * 25)

            matched.append({
                **opportunity,
                "match_score": score,
                "matched_skills": matched_skills,
            })

        matched.sort(key=lambda item: item.get("match_score", 0), reverse=True)
        return matched

    @staticmethod
    def analyze_cv_text(
        cv_text: str,
    ) -> Dict[str, Any]:
        """Analyse raw CV text and return structured feedback."""
        text_lower = cv_text.lower() if cv_text else ""
        skills_found = []
        common_skills = [
            "python", "java", "c++", "javascript", "typescript", "react",
            "fastapi", "django", "docker", "kubernetes", "aws", "pytorch",
            "tensorflow", "sql", "postgresql", "redis", "git", "linux",
        ]
        for skill in common_skills:
            if skill in text_lower:
                skills_found.append(skill.capitalize())

        return {
            "strengths": skills_found[:5] if skills_found else ["General programming proficiency"],
            "recommendations": [
                "Add measurable project achievements.",
                "Highlight Machine Learning and AI projects.",
                "Include relevant technical skills and tools.",
            ],
        }

    # Keep old name as alias for backwards compatibility
    @staticmethod
    def match_student(
        student_context: Dict[str, Any],
        opportunities: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        skills = [
            skill.get("name", "") if isinstance(skill, dict) else str(skill)
            for skill in student_context.get("skills", [])
        ]
        return CareerTools.match_student_to_job(skills, opportunities)

    @staticmethod
    def generate_cv_feedback(
        student_context: Dict[str, Any],
        opportunities: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:
        skills = [
            skill.get("name") if isinstance(skill, dict) else str(skill)
            for skill in student_context.get("skills", [])
            if skill
        ]
        return {
            "strengths": skills[:5],
            "recommendations": [
                "Add measurable project achievements.",
                "Highlight Machine Learning and AI projects.",
                "Include relevant technical skills and tools.",
            ],
        }

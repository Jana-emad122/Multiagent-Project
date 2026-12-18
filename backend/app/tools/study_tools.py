from typing import Any, Dict, List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models.academic import Course


class StudyTools:
    """Tools for academic skill-gap analysis and course search."""

    @staticmethod
    def analyze_skill_gap(
        current_skills: List[Dict[str, Any]],
        goal_text: str,
    ) -> List[Dict[str, Any]]:

        existing_skill_names = {
            s.get("name", "").lower(): s.get("level", "beginner")
            for s in current_skills
        }

        goal_lower = goal_text.lower()
        gaps: List[Dict[str, Any]] = []

        target_domains = {
            "ai": [
                (
                    "Machine Learning Foundations",
                    "Intermediate",
                    "Complete ML fundamentals and Linear Algebra",
                ),
                (
                    "Deep Learning & PyTorch",
                    "Practical",
                    "Build 2 deep learning portfolio projects",
                ),
                (
                    "Data Preprocessing & Pandas",
                    "Intermediate",
                    "Complete a data cleaning and preprocessing project",
                ),
            ],
            "web": [
                (
                    "Frontend Architecture & Next.js",
                    "Intermediate",
                    "Build a responsive full-stack web application",
                ),
                (
                    "RESTful API & FastAPI",
                    "Intermediate",
                    "Design authenticated backend services",
                ),
            ],
            "cloud": [
                (
                    "Docker & Containerization",
                    "Intermediate",
                    "Containerize an application with Docker",
                ),
                (
                    "CI/CD Pipelines",
                    "Basic",
                    "Set up an automated GitHub Actions workflow",
                ),
            ],
        }

        matched_domain = "ai"

        if any(word in goal_lower for word in ["web", "frontend", "backend", "react"]):
            matched_domain = "web"
        elif any(
            word in goal_lower
            for word in ["cloud", "docker", "devops", "kubernetes"]
        ):
            matched_domain = "cloud"
        elif any(
            word in goal_lower
            for word in ["ai", "machine learning", "deep learning", "ml"]
        ):
            matched_domain = "ai"

        for skill, target_level, action in target_domains[matched_domain]:
            current_level = existing_skill_names.get(skill.lower(), "None")

            if current_level.lower() != target_level.lower():
                gaps.append(
                    {
                        "skill": skill,
                        "current_level": current_level,
                        "target_level": target_level,
                        "recommended_action": action,
                    }
                )

        return gaps

    @staticmethod
    async def search_courses(
        query: str,
        db: AsyncSession,
        limit: int = 5,
    ) -> List[Dict[str, Any]]:

        result = await db.execute(
            select(Course)
            .where(
                (Course.title.ilike(f"%{query}%"))
                | (Course.description.ilike(f"%{query}%"))
            )
            .limit(limit)
        )

        courses = result.scalars().all()

        return [
            {
                "id": c.id,
                "code": c.code,
                "title": c.title,
                "description": c.description,
                "prerequisites": c.prerequisites or [],
            }
            for c in courses
        ]

    @staticmethod
    def estimate_effort(milestone_topics: List[str]) -> float:
        base_hours_per_topic = 4.0
        return max(6.0, len(milestone_topics) * base_hours_per_topic)
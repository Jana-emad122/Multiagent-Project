import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.tools.study_tools import StudyTools


class StudyAgent:
    """Agent responsible for skill gap identification and milestone roadmaps."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def execute(
        self,
        student_context: Dict[str, Any],
        goal_text: str,
        rag_context: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        skills = student_context.get("skills", [])
        skill_gaps = StudyTools.analyze_skill_gap(skills, goal_text)

        # Build milestone breakdown
        milestones = [
            {
                "id": f"ms-{uuid.uuid4().hex[:6]}",
                "title": "Phase 1: Mathematical Foundations & Python for ML",
                "description": "Linear Algebra, Vector Calculus, NumPy and Pandas data handling",
                "estimated_hours": 12.0,
                "skills_covered": ["Linear Algebra", "Python", "NumPy"],
                "prerequisites": ["CS101 Intro to Programming"],
                "resources": [
                    {"title": "CS401: Artificial Intelligence (University Catalog)", "type": "course", "source_type": "institutional_verified"},
                    {"title": "3Blue1Brown: Essence of Linear Algebra", "type": "video", "source_type": "external"},
                ],
                "status": "pending",
            },
            {
                "id": f"ms-{uuid.uuid4().hex[:6]}",
                "title": "Phase 2: Supervised & Unsupervised Machine Learning",
                "description": "Regression, Classification, Decision Trees, and Evaluation Metrics",
                "estimated_hours": 16.0,
                "skills_covered": ["Scikit-Learn", "Model Evaluation"],
                "prerequisites": ["Phase 1"],
                "resources": [
                    {"title": "Hands-On Machine Learning with Scikit-Learn", "type": "book", "source_type": "external"}
                ],
                "status": "pending",
            },
            {
                "id": f"ms-{uuid.uuid4().hex[:6]}",
                "title": "Phase 3: Deep Learning, Neural Networks & PyTorch",
                "description": "CNNs, Transformers, and practical project implementation",
                "estimated_hours": 20.0,
                "skills_covered": ["PyTorch", "Deep Learning", "Computer Vision"],
                "prerequisites": ["Phase 2"],
                "resources": [
                    {"title": "PyTorch Official Deep Learning Tutorials", "type": "tutorial", "source_type": "external"}
                ],
                "status": "pending",
            },
        ]

        return {
            "status": "completed",
            "skill_gaps": skill_gaps,
            "roadmap_milestones": milestones,
        }

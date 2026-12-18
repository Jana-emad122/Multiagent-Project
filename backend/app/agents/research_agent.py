from typing import Any, Dict, List
from app.tools.research_tools import ResearchTools


class ResearchAgent:
    """Agent responsible for external internet information retrieval (jobs, internships, courses)."""

    async def execute(self, goal_text: str) -> Dict[str, Any]:
        opportunities = await ResearchTools.search_opportunities(query=goal_text)
        return {
            "status": "completed",
            "opportunities": opportunities,
            "source_type": "external",
        }

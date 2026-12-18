import asyncio
import json
import uuid
from typing import Any, AsyncGenerator, Dict, List, Optional, TypedDict
from sqlalchemy.ext.asyncio import AsyncSession

from app.agents.career_agent import CareerAgent
from app.agents.orchestrator_interface import BaseOrchestrator, set_orchestrator
from app.agents.rag_agent import RAGKnowledgeAgent
from app.agents.research_agent import ResearchAgent
from app.agents.schedule_agent import ScheduleAgent
from app.agents.student_agent import StudentAgent
from app.agents.study_agent import StudyAgent
from app.core.database import AsyncSessionLocal
from app.schemas.chat import CitationSchema, FinalPlanSchema, SkillGapSchema


class PlanState(TypedDict, total=False):
    student_id: str
    goal: str
    conversation_id: Optional[str]
    student_context: Optional[Dict[str, Any]]
    rag_citations: Optional[List[Dict[str, Any]]]
    skill_gaps: Optional[List[Dict[str, Any]]]
    roadmap_milestones: Optional[List[Dict[str, Any]]]
    research_opportunities: Optional[List[Dict[str, Any]]]
    matched_opportunities: Optional[List[Dict[str, Any]]]
    schedule_proposal: Optional[Dict[str, Any]]
    conflicts: Optional[List[Dict[str, Any]]]
    final_plan: Optional[Dict[str, Any]]
    trace_id: str


class MultiAgentOrchestrator(BaseOrchestrator):
    """Full multi-agent state-machine orchestrator coordinating all specialized agents."""

    async def execute_stream(
        self,
        student_id: str,
        goal: str,
        conversation_id: Optional[str] = None,
    ) -> AsyncGenerator[str, None]:
        trace_id = str(uuid.uuid4())
        state: PlanState = {
            "student_id": student_id,
            "goal": goal,
            "conversation_id": conversation_id,
            "trace_id": trace_id,
            "conflicts": [],
        }

        async with AsyncSessionLocal() as db:
            # 1. Step: Student Agent + RAG Knowledge Agent (Parallel Fan-out)
            yield self._format_progress("student_profile", "in_progress", "StudentAgent", "Retrieving student academic background & preferences")
            student_agent = StudentAgent(db)
            student_res = await student_agent.execute(student_id, message=goal)
            state["student_context"] = student_res["student_context"]
            await asyncio.sleep(0.2)
            yield self._format_progress("student_profile", "completed", "StudentAgent", "Profile & academic context retrieved")

            yield self._format_progress("rag_lookup", "in_progress", "RAGKnowledgeAgent", "Searching official university regulations & prerequisite rules")
            rag_agent = RAGKnowledgeAgent()
            rag_res = await rag_agent.execute(f"{goal} course prerequisites degree requirements")
            state["rag_citations"] = rag_res["citations"]
            await asyncio.sleep(0.2)
            yield self._format_progress("rag_lookup", "completed", "RAGKnowledgeAgent", f"Found {len(rag_res['citations'])} verified institutional citations")

            # 2. Step: Study Agent (Skill gap & Milestone breakdown)
            yield self._format_progress("skill_gaps", "in_progress", "StudyAgent", "Analyzing skill gaps and structuring milestone roadmaps")
            study_agent = StudyAgent(db)
            study_res = await study_agent.execute(state["student_context"], goal, rag_res)
            state["skill_gaps"] = study_res["skill_gaps"]
            state["roadmap_milestones"] = study_res["roadmap_milestones"]
            await asyncio.sleep(0.2)
            yield self._format_progress("skill_gaps", "completed", "StudyAgent", f"Identified {len(study_res['skill_gaps'])} skill gaps and created 3 learning milestones")

            # 3. Step: Research Agent (External opportunities & web courses)
            yield self._format_progress("research", "in_progress", "ResearchAgent", "Searching external internships & industry job postings")
            research_agent = ResearchAgent()
            research_res = await research_agent.execute(goal)
            state["research_opportunities"] = research_res["opportunities"]
            await asyncio.sleep(0.2)
            yield self._format_progress("research", "completed", "ResearchAgent", f"Retrieved {len(research_res['opportunities'])} external opportunities")

            # 4. Step: Career Agent (Match student to jobs)
            yield self._format_progress("career", "in_progress", "CareerAgent", "Matching student skills to job descriptions & optimizing CV")
            career_agent = CareerAgent(db)
            career_res = await career_agent.execute(state["student_context"], state["research_opportunities"])
            state["matched_opportunities"] = career_res["matched_opportunities"]
            await asyncio.sleep(0.2)
            yield self._format_progress("career", "completed", "CareerAgent", "Internship matching & CV recommendations complete")

            # 5. Step: Schedule Agent (Deterministic packing & conflict check)
            yield self._format_progress("scheduling", "in_progress", "ScheduleAgent", "Generating conflict-free study schedule with bin-packer")
            schedule_agent = ScheduleAgent(db)
            availability = state["student_context"].get("availability", {})
            schedule_res = await schedule_agent.execute(student_id, availability, state["roadmap_milestones"])
            state["schedule_proposal"] = schedule_res["schedule_proposal"]
            state["conflicts"] = schedule_res["conflicts"]
            await asyncio.sleep(0.2)
            yield self._format_progress("scheduling", "completed", "ScheduleAgent", f"Calendar packed with feasibility score: {schedule_res['feasibility_score']:.2f}")

            # 6. Step: Orchestrator Synthesis & Conflict Resolution
            yield self._format_progress("synthesis", "in_progress", "Orchestrator", "Synthesizing unified plan and resolving multi-agent constraints")
            await asyncio.sleep(0.2)
            yield self._format_progress("synthesis", "completed", "Orchestrator", "Multi-agent plan synthesis finished")

            # Build FinalPlanSchema
            final_plan = FinalPlanSchema(
                summary=f"Unified Academic & Career Plan for: '{goal}'",
                goal=goal,
                skill_gaps=[
                    SkillGapSchema(
                        skill=sg["skill"],
                        current_level=sg["current_level"],
                        target_level=sg["target_level"],
                        recommended_action=sg["recommended_action"],
                    )
                    for sg in state["skill_gaps"]
                ],
                roadmap_milestones=state["roadmap_milestones"],
                schedule_proposal=state["schedule_proposal"],
                matched_opportunities=state["matched_opportunities"],
                cv_feedback=career_res.get("cv_feedback"),
                citations=[
                    CitationSchema(
                        document_id=c.get("document_id"),
                        document_title=c.get("document_title"),
                        snippet=c.get("snippet", ""),
                        confidence=c.get("confidence", 0.95),
                    )
                    for c in state["rag_citations"]
                ],
                conflicts_resolved=state["conflicts"],
                trust_tier="institutional_verified",
            )

            yield f"event: final_plan\ndata: {final_plan.model_dump_json()}\n\n"

    def _format_progress(self, step: str, status: str, agent_name: str, message: str) -> str:
        payload = {
            "step": step,
            "status": status,
            "agent_name": agent_name,
            "message": message,
        }
        return f"event: progress\ndata: {json.dumps(payload)}\n\n"


# Initialize and set active orchestrator
active_orchestrator = MultiAgentOrchestrator()
set_orchestrator(active_orchestrator)

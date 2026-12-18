"""
Chat-specific Pydantic schemas used by the multi-agent orchestrator.
"""
from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class SkillGapSchema(BaseModel):
    skill: str
    current_level: str
    target_level: str
    recommended_action: str


class CitationSchema(BaseModel):
    document_id: Optional[str] = None
    document_title: Optional[str] = None
    snippet: str = ""
    confidence: float = 0.9


class FinalPlanSchema(BaseModel):
    summary: str
    goal: str
    domain: Optional[str] = None
    skill_gaps: List[SkillGapSchema] = []
    roadmap_milestones: List[Dict[str, Any]] = []
    schedule_proposal: Optional[Dict[str, Any]] = None
    matched_opportunities: List[Dict[str, Any]] = []
    cv_feedback: Optional[Dict[str, Any]] = None
    citations: List[CitationSchema] = []
    conflicts_resolved: List[Dict[str, Any]] = []
    trust_tier: str = "HIGH"

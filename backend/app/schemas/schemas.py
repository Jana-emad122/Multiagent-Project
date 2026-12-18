from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr


# ── Auth ─────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str = "New Student"
    role: str = "student"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool

    model_config = {"from_attributes": True}


# ── Student Profile ──────────────────────────────────────────────────────────

class ProfileUpdate(BaseModel):
    degree_program: Optional[str] = None
    year: Optional[int] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    goals: Optional[List[str]] = None
    availability: Optional[Dict[str, Any]] = None
    learning_prefs: Optional[Dict[str, Any]] = None


# ── Chat ─────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    message: str
    conversation_id: Optional[str] = None


# ── Roadmap ──────────────────────────────────────────────────────────────────

class RoadmapSave(BaseModel):
    title: str
    description: Optional[str] = None
    courses: Optional[List[Dict[str, Any]]] = None
    milestones: Optional[List[Dict[str, Any]]] = None
    status: str = "active"


class RoadmapOut(BaseModel):
    id: str
    student_id: str
    title: str
    description: Optional[str] = None
    courses: Optional[List[Dict[str, Any]]] = None
    milestones: Optional[List[Dict[str, Any]]] = None
    status: str

    model_config = {"from_attributes": True}


# ── Schedule ─────────────────────────────────────────────────────────────────

class ScheduleSave(BaseModel):
    title: str
    slots: Optional[List[Dict[str, Any]]] = None
    week_start: Optional[str] = None


class ScheduleOut(BaseModel):
    id: str
    student_id: str
    title: str
    slots: Optional[List[Dict[str, Any]]] = None
    week_start: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Knowledge ────────────────────────────────────────────────────────────────

class KnowledgeIngest(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    source_url: Optional[str] = None


class KnowledgeSearch(BaseModel):
    query: str
    top_k: int = 5


# ── Career & CV ──────────────────────────────────────────────────────────────

class CVAnalyzeRequest(BaseModel):
    text: Optional[str] = None
    filename: Optional[str] = None


# ── Feedback ─────────────────────────────────────────────────────────────────

class FeedbackCreate(BaseModel):
    rating: int
    comment: Optional[str] = None
    context: Optional[Dict[str, Any]] = None


# ── Notification ─────────────────────────────────────────────────────────────

class NotificationOut(BaseModel):
    id: str
    title: str
    body: Optional[str] = None
    is_read: bool

    model_config = {"from_attributes": True}
class KnowledgeChunkResult(BaseModel):
    chunk_id: str
    document_id: str
    document_title: str = ""
    content: str
    similarity_score: float = 0.0
    metadata: Dict[str, Any] = {}

    model_config = {"from_attributes": True}


class KnowledgeSearchResponse(BaseModel):
    query: str
    results: List[KnowledgeChunkResult]
    total_found: int

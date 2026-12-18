"""
Students router – profile CRUD + onboarding + dashboard summary
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.db.models.user import StudentProfile, User
from app.schemas.schemas import ProfileUpdate

router = APIRouter(prefix="/students", tags=["students"])


# ── Helper: resolve current user from JWT ───────────────────────────────────

async def _get_current_user_optional(request: Request, db: AsyncSession) -> User | None:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    token = auth.split(" ", 1)[1]
    from app.core.security import decode_token
    payload = decode_token(token)
    if not payload:
        return None
    result = await db.execute(select(User).where(User.id == payload.get("sub")))
    return result.scalar_one_or_none()


# ── Onboarding (saves profile for logged-in user) ───────────────────────────

@router.post("/me/onboarding")
async def onboarding(
    payload: ProfileUpdate,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = result.scalar_one_or_none()

    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)
        await db.flush()

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(profile, field, value)

    await db.commit()
    await db.refresh(profile)
    return {"profile_id": profile.id, "status": "saved"}


# ── Dashboard summary (returns user-specific data) ──────────────────────────

@router.get("/me/dashboard")
async def dashboard_summary(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = result.scalar_one_or_none()

    study_hours_target = 15
    if profile and profile.availability:
        study_hours_target = profile.availability.get("weekly_study_hours", 15)

    goals = []
    if profile and profile.goals:
        goals = profile.goals

    skills = []
    if profile and profile.skills:
        skills = profile.skills

    degree = profile.degree_program if profile else "Computer Science"
    year_map = {1: "Freshman", 2: "Sophomore", 3: "Junior", 4: "Senior"}
    year_label = year_map.get(profile.year if profile else 3, "Junior")

    return {
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
        },
        "profile": {
            "degree_program": degree,
            "year_label": year_label,
            "skills": skills,
            "goals": goals,
            "weekly_study_hours": study_hours_target,
            "profile_id": profile.id if profile else None,
        },
        "stats": {
            "weekly_hours_target": study_hours_target,
            "roadmap_progress": "0 milestones",
            "matched_internships": 0,
            "schedule_score": "Not yet generated",
        }
    }


# ── Profile CRUD ─────────────────────────────────────────────────────────────

@router.get("/profile/{student_id}")
async def get_profile(student_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(StudentProfile).where(StudentProfile.id == student_id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "degree_program": profile.degree_program,
        "year": profile.year,
        "skills": profile.skills,
        "interests": profile.interests,
        "goals": profile.goals,
        "availability": profile.availability,
    }


@router.patch("/profile/{student_id}")
async def update_profile(
    student_id: str, payload: ProfileUpdate, db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(StudentProfile).where(StudentProfile.id == student_id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(profile, field, value)

    await db.commit()
    return {"status": "updated"}

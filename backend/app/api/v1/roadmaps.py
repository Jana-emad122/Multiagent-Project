"""
Roadmaps router
"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.db.models.user import Roadmap, StudentProfile, User
from app.schemas.schemas import RoadmapOut, RoadmapSave
from app.api.v1.students import _get_current_user_optional

router = APIRouter(prefix="/roadmaps", tags=["roadmaps"])


@router.get("/me")
async def get_my_roadmap(request: Request, db: AsyncSession = Depends(get_db)):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    res = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = res.scalar_one_or_none()
    if not profile:
        return []

    r_res = await db.execute(
        select(Roadmap).where(Roadmap.student_id == profile.id).order_by(Roadmap.created_at.desc())
    )
    roadmaps = r_res.scalars().all()
    return roadmaps


@router.post("/save")
async def save_my_roadmap(
    payload: RoadmapSave,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    res = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = res.scalar_one_or_none()
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)
        await db.flush()

    # Create new active roadmap
    new_roadmap = Roadmap(
        student_id=profile.id,
        title=payload.title,
        description=payload.description or "",
        courses=payload.courses or [],
        milestones=payload.milestones or [],
        status=payload.status,
    )
    db.add(new_roadmap)
    await db.commit()
    await db.refresh(new_roadmap)
    return {
        "status": "saved",
        "id": new_roadmap.id,
        "title": new_roadmap.title,
        "milestones_count": len(new_roadmap.milestones or []),
    }


@router.patch("/milestone-toggle")
async def toggle_milestone(
    payload: dict,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    res = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = res.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    r_res = await db.execute(
        select(Roadmap).where(Roadmap.student_id == profile.id).order_by(Roadmap.created_at.desc())
    )
    roadmap = r_res.scalar_one_or_none()
    if not roadmap or not roadmap.milestones:
        return {"status": "no_roadmap"}

    milestone_id = payload.get("milestone_id")
    new_status = payload.get("status")

    updated_milestones = []
    for m in roadmap.milestones:
        if m.get("id") == milestone_id:
            m_copy = dict(m)
            m_copy["status"] = new_status or ("completed" if m.get("status") != "completed" else "in_progress")
            updated_milestones.append(m_copy)
        else:
            updated_milestones.append(m)

    roadmap.milestones = updated_milestones
    await db.commit()
    return {"status": "updated", "milestones": updated_milestones}


@router.get("/student/{student_id}", response_model=list[RoadmapOut])
async def list_roadmaps(student_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Roadmap).where(Roadmap.student_id == student_id))
    return result.scalars().all()

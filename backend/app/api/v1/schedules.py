"""
Schedules router + ICS Calendar export
"""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.db.models.user import Schedule, StudentProfile
from app.schemas.schemas import ScheduleOut, ScheduleSave
from app.api.v1.students import _get_current_user_optional

router = APIRouter(prefix="/schedules", tags=["schedules"])


@router.get("/me")
async def get_my_schedule(request: Request, db: AsyncSession = Depends(get_db)):
    user = await _get_current_user_optional(request, db)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    res = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
    profile = res.scalar_one_or_none()
    if not profile:
        return []

    s_res = await db.execute(
        select(Schedule).where(Schedule.student_id == profile.id).order_by(Schedule.created_at.desc())
    )
    schedules = s_res.scalars().all()
    return schedules


@router.post("/save")
async def save_my_schedule(
    payload: ScheduleSave,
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

    new_schedule = Schedule(
        student_id=profile.id,
        title=payload.title,
        slots=payload.slots or [],
        week_start=payload.week_start or datetime.now().strftime("%Y-%m-%d"),
    )
    db.add(new_schedule)
    await db.commit()
    await db.refresh(new_schedule)
    return {
        "status": "saved",
        "id": new_schedule.id,
        "title": new_schedule.title,
        "slots_count": len(new_schedule.slots or []),
    }


@router.get("/default/export.ics")
@router.get("/{schedule_id}/export.ics")
async def export_ics(
    schedule_id: str = "default",
    request: Request = None,
    db: AsyncSession = Depends(get_db),
):
    """Generate dynamic RFC-5545 iCalendar file based on student's schedule."""
    events_to_export = []
    
    # Try fetching schedule from db if token exists
    if request:
        user = await _get_current_user_optional(request, db)
        if user:
            res = await db.execute(select(StudentProfile).where(StudentProfile.user_id == user.id))
            profile = res.scalar_one_or_none()
            if profile:
                s_res = await db.execute(
                    select(Schedule).where(Schedule.student_id == profile.id).order_by(Schedule.created_at.desc())
                )
                sched = s_res.scalars().first()
                if sched and sched.slots:
                    events_to_export = sched.slots

    if not events_to_export:
        events_to_export = [
            {"day": "Monday", "time": "18:00 - 20:00", "title": "Deep Learning & PyTorch Study Block"},
            {"day": "Tuesday", "time": "19:00 - 21:00", "title": "Linear Algebra & Matrix Operations"},
            {"day": "Thursday", "time": "18:00 - 20:00", "title": "Hands-on Project Development"},
            {"day": "Saturday", "time": "10:00 - 13:00", "title": "Deep Work & Kaggle Practice"},
        ]

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//University AI Multi-Agent Platform//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "X-WR-CALNAME:University AI Study Schedule",
        "X-WR-TIMEZONE:UTC",
    ]

    day_offsets = {
        "Monday": 0, "Mon": 0,
        "Tuesday": 1, "Tue": 1,
        "Wednesday": 2, "Wed": 2,
        "Thursday": 3, "Thu": 3,
        "Friday": 4, "Fri": 4,
        "Saturday": 5, "Sat": 5,
        "Sunday": 6, "Sun": 6,
    }

    base_date = datetime.now()
    # Find next Monday
    days_ahead = (0 - base_date.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    monday = base_date + timedelta(days=days_ahead)

    for i, ev in enumerate(events_to_export):
        day_str = ev.get("day", "Monday")
        title = ev.get("title", "Study Session")
        offset = day_offsets.get(day_str.split()[0], i % 7)
        event_date = monday + timedelta(days=offset)
        date_str = event_date.strftime("%Y%m%d")

        lines.extend([
            "BEGIN:VEVENT",
            f"UID:university-ai-{i}-{date_str}@university.edu",
            f"DTSTAMP:{datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')}",
            f"DTSTART:{date_str}T180000Z",
            f"DTEND:{date_str}T200000Z",
            f"SUMMARY:{title}",
            f"DESCRIPTION:University AI Multi-Agent Scheduled Block: {day_str} ({ev.get('time', '18:00-20:00')})",
            "STATUS:CONFIRMED",
            "END:VEVENT",
        ])

    lines.append("END:VCALENDAR\r\n")
    ics_content = "\r\n".join(lines)

    return Response(
        content=ics_content,
        media_type="text/calendar",
        headers={"Content-Disposition": 'attachment; filename="study_schedule.ics"'},
    )

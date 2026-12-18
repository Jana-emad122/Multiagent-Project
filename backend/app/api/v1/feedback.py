"""
Feedback router
"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.db.models.user import Feedback
from app.schemas.schemas import FeedbackCreate

router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.post("/{user_id}", status_code=201)
async def submit_feedback(user_id: str, payload: FeedbackCreate, db: AsyncSession = Depends(get_db)):
    fb = Feedback(
        user_id=user_id,
        rating=payload.rating,
        comment=payload.comment,
        context=payload.context,
    )
    db.add(fb)
    await db.commit()
    return {"status": "submitted"}

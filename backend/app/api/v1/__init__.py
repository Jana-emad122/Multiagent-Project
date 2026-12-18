from fastapi import APIRouter
from app.api.v1 import auth, chat, students, roadmaps, schedules, career, knowledge, notifications, feedback, admin

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(chat.router)
api_router.include_router(students.router)
api_router.include_router(roadmaps.router)
api_router.include_router(schedules.router)
api_router.include_router(career.router)
api_router.include_router(knowledge.router)
api_router.include_router(notifications.router)
api_router.include_router(feedback.router)
api_router.include_router(admin.router)

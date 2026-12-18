import uuid
from sqlalchemy import Column, String, Text, JSON
from app.db.base import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


class Course(Base):
    __tablename__ = "courses"

    id = Column(String(36), primary_key=True, default=gen_uuid)
    code = Column(String(50), nullable=False, unique=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    prerequisites = Column(JSON, nullable=True, default=list)

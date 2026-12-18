"""
Knowledge / RAG router
"""
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.db.models.user import KnowledgeDocument, KnowledgeChunk
from app.schemas.schemas import KnowledgeIngest, KnowledgeSearch

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.post("/ingest", status_code=201)
async def ingest_document(payload: KnowledgeIngest, db: AsyncSession = Depends(get_db)):
    doc = KnowledgeDocument(
        title=payload.title,
        content=payload.content,
        category=payload.category or "General",
        source_url=payload.source_url,
    )
    db.add(doc)
    await db.flush()

    text = payload.content or ""
    chunk_size = 500
    for i, start in enumerate(range(0, len(text), chunk_size)):
        chunk = KnowledgeChunk(
            document_id=doc.id,
            chunk_index=i,
            content=text[start : start + chunk_size],
        )
        db.add(chunk)

    await db.commit()
    return {"document_id": doc.id, "status": "ingested"}


@router.post("/search")
async def search_knowledge_post(payload: KnowledgeSearch, db: AsyncSession = Depends(get_db)):
    return await _perform_search(payload.query, payload.top_k, db)


@router.get("/search")
async def search_knowledge_get(query: str = Query(..., min_length=1), top_k: int = Query(5, ge=1), db: AsyncSession = Depends(get_db)):
    return await _perform_search(query, top_k, db)


async def _perform_search(query: str, top_k: int, db: AsyncSession):
    result = await db.execute(select(KnowledgeDocument))
    docs = result.scalars().all()
    q = query.lower()
    
    matches = []
    for d in docs:
        score = 0
        text = (d.content or "").lower()
        title = (d.title or "").lower()
        if q in title:
            score += 3
        if q in text:
            score += 2
        for word in q.split():
            if len(word) > 2 and (word in title or word in text):
                score += 1

        if score > 0:
            snippet = (d.content or "")[:300] + "..." if len(d.content or "") > 300 else (d.content or "")
            matches.append({
                "id": d.id,
                "title": d.title,
                "category": d.category,
                "snippet": snippet,
                "score": score,
                "source_url": d.source_url,
            })

    matches.sort(key=lambda x: x["score"], reverse=True)
    return {"results": matches[:top_k], "total": len(matches)}


@router.get("/documents")
async def list_documents(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(KnowledgeDocument))
    docs = result.scalars().all()
    return [{"id": d.id, "title": d.title, "category": d.category, "source_url": d.source_url} for d in docs]

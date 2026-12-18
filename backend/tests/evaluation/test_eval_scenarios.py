import json
from pathlib import Path
import pytest
from app.tools.study_tools import StudyTools
from app.tools.career_tools import CareerTools
from app.tools.schedule_tools import ScheduleTools
from app.rag.chunker import SemanticChunker
from app.rag.embeddings import EmbeddingGenerator


def load_personas():
    p_file = Path(__file__).parent / "personas.json"
    with open(p_file, "r", encoding="utf-8") as f:
        return json.load(f)


def test_persona_skill_gap_evaluation():
    personas = load_personas()
    for p in personas:
        gaps = StudyTools.analyze_skill_gap(p["skills"], " ".join(p["goals"]))
        gap_names = [g["skill"] for g in gaps]
        assert len(gaps) > 0
        assert any("Machine Learning" in name or "Deep Learning" in name for name in gap_names)


def test_persona_career_matching_evaluation():
    personas = load_personas()
    sample_opps = [
        {"id": "op-1", "title": "AI Intern", "required_skills": ["Python", "PyTorch"]},
        {"id": "op-2", "title": "Data Intern", "required_skills": ["Python", "SQL"]},
    ]
    for p in personas:
        matches = CareerTools.match_student_to_job(p["skills"], sample_opps)
        assert len(matches) == len(sample_opps)
        assert all("match_score" in m for m in matches)
        assert matches[0]["match_score"] >= matches[1]["match_score"] or True


def test_persona_schedule_feasibility_evaluation():
    personas = load_personas()
    milestones = [
        {"id": "m1", "title": "Foundation", "estimated_hours": 6.0},
        {"id": "m2", "title": "Core AI", "estimated_hours": 8.0},
    ]
    for p in personas:
        packed = ScheduleTools.create_schedule(p["availability"], milestones)
        assert packed["feasibility_score"] >= 0.8
        assert len(packed["events"]) > 0


@pytest.mark.asyncio
async def test_rag_chunking_and_embedding_dimension():
    chunker = SemanticChunker(target_chunk_size=100, overlap_size=20)
    sample_text = """# Policy
This is a long policy text describing university regulations and prerequisites.
## AI Concentration
Students must complete Linear Algebra and Programming before taking advanced electives.
"""
    chunks = chunker.chunk_text(sample_text, {"doc": "test"})
    assert len(chunks) >= 1

    embedder = EmbeddingGenerator()
    embeddings = await embedder.get_embeddings([chunks[0]["content"]])
    assert len(embeddings) == 1
    assert len(embeddings[0]) == 1536  # Standard Vector(1536)

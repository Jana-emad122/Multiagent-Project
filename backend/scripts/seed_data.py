import asyncio
import uuid
from datetime import datetime, timezone
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.db.models.academic import AcademicProgram, Course
from app.db.models.career import Opportunity
from app.db.models.knowledge import KnowledgeDocument
from app.db.models.user import StudentProfile, User
from app.rag.rag_service import active_rag_service


async def seed_database():
    print("🌱 Starting database seeding...")
    async with AsyncSessionLocal() as db:
        # 1. Create Demo Admin User
        admin_email = "admin@university.edu"
        admin_res = await db.execute(select(User).where(User.email == admin_email))
        if not admin_res.scalar_one_or_none():
            admin_user = User(
                email=admin_email,
                password_hash=get_password_hash("AdminPass123!"),
                role="admin",
            )
            db.add(admin_user)
            print(f"  ✓ Created admin user: {admin_email}")

        # 2. Create Demo Student User & Profile
        student_email = "student@university.edu"
        student_res = await db.execute(select(User).where(User.email == student_email))
        student_user = student_res.scalar_one_or_none()
        if not student_user:
            student_user = User(
                email=student_email,
                password_hash=get_password_hash("StudentPass123!"),
                role="student",
            )
            db.add(student_user)
            await db.flush()

            profile = StudentProfile(
                user_id=student_user.id,
                degree_program="Artificial Intelligence & Data Science",
                year=3,
                skills=[
                    {"name": "Python", "level": "intermediate"},
                    {"name": "SQL", "level": "intermediate"},
                    {"name": "Git", "level": "beginner"},
                ],
                interests=["Machine Learning", "Computer Vision", "Robotics"],
                goals=["Learn Deep Learning and PyTorch", "Secure Summer 2027 AI Internship"],
                availability={
                    "weekly_study_hours": 15,
                    "preferred_times": ["evening", "weekend"],
                },
                learning_prefs={
                    "pace": "moderate",
                    "format": ["videos", "interactive_coding", "projects"],
                    "language": "en",
                },
            )
            db.add(profile)
            print(f"  ✓ Created demo student: {student_email} with complete profile")

        # 3. Create Academic Programs & Courses
        cs_prog = AcademicProgram(
            name="Bachelor of Science in Computer Science",
            department="Computer Science",
            requirements={"core_credits": 72, "elective_credits": 30, "total_credits": 120},
        )
        ai_prog = AcademicProgram(
            name="Bachelor of Science in Artificial Intelligence",
            department="Artificial Intelligence",
            requirements={"core_credits": 78, "elective_credits": 36, "total_credits": 128},
        )
        db.add_all([cs_prog, ai_prog])
        await db.flush()

        courses_data = [
            ("CS101", "Introduction to Computer Science & Python", "Foundations of programming, algorithmic thinking, and basic data structures.", [], cs_prog.id),
            ("CS201", "Data Structures & Algorithms", "Stacks, queues, trees, graphs, sorting algorithms, and asymptotic complexity analysis.", ["CS101"], cs_prog.id),
            ("MATH204", "Linear Algebra & Matrices", "Vector spaces, linear transformations, eigenvalues, and matrix factorizations for computation.", [], cs_prog.id),
            ("CS301", "Database Systems & SQL", "Relational algebra, SQL, index structures, query optimization, and transaction management.", ["CS201"], cs_prog.id),
            ("CS401", "Introduction to Machine Learning", "Supervised learning, linear models, decision trees, support vector machines, and clustering.", ["CS201", "MATH204"], ai_prog.id),
            ("CS402", "Deep Learning & Neural Networks", "Backpropagation, CNNs, RNNs, Attention mechanisms, Transformers, and PyTorch frameworks.", ["CS401"], ai_prog.id),
            ("CS405", "Natural Language Processing", "Language models, tokenization, text embeddings, sentiment analysis, and LLM fine-tuning.", ["CS401"], ai_prog.id),
            ("CS408", "Computer Vision", "Image processing, object detection, segmentation, and vision transformer architectures.", ["CS401"], ai_prog.id),
        ]

        for code, title, desc, prereqs, prog_id in courses_data:
            c_check = await db.execute(select(Course).where(Course.code == code))
            if not c_check.scalar_one_or_none():
                course = Course(
                    code=code,
                    title=title,
                    description=desc,
                    prerequisites=prereqs,
                    program_id=prog_id,
                )
                db.add(course)
        print("  ✓ Seeded academic programs and courses")

        # 4. Create Opportunities
        opportunities_data = [
            ("internship", "Computer Vision & AI Engineering Intern", "VisionTech Labs", "Remote", ["Python", "PyTorch", "OpenCV"], "https://example.com/jobs/cv-intern"),
            ("internship", "Machine Learning Software Intern", "Alpha AI Robotics", "Hybrid / City Campus", ["Python", "Machine Learning", "Git"], "https://example.com/jobs/ml-software"),
            ("internship", "Data Science & NLP Intern", "Cognitive Health Systems", "On-site", ["Python", "Pandas", "SQL", "Scikit-Learn"], "https://example.com/jobs/nlp-intern"),
            ("scholarship", "Undergraduate AI Excellence Scholarship", "University Research Foundation", "Campus", ["Academic Merit", "Research Proposal"], "https://example.com/scholarships/ai-excellence"),
        ]

        for opp_type, title, company, loc, req_skills, url in opportunities_data:
            opp = Opportunity(
                type=opp_type,
                title=title,
                company=company,
                location=loc,
                required_skills=req_skills,
                source_url=url,
                source_type="external",
                fetched_at=datetime.now(timezone.utc),
            )
            db.add(opp)
        print("  ✓ Seeded career opportunities & internships")

        # 5. Ingest Knowledge Documents for RAG
        handbook_content = """# University Academic Handbook 2026-2027

## Section 1: Degree Requirements for AI Concentration
Students enrolled in the Artificial Intelligence program must complete at least 128 total credit hours. A minimum cumulative GPA of 2.50 is required for graduation.

## Section 2: Prerequisite Policies and Course Progression
Students must complete all 200-level core courses before enrolling in 400-level electives. Specifically, CS401 (Machine Learning) requires prior completion of CS201 (Data Structures) and MATH204 (Linear Algebra) with a grade of C or better.

## Section 3: Summer Internship & Co-op Academic Credit
To receive academic credit for summer internships:
1. The student must have completed at least 60 credits (Junior standing).
2. The work term must span a minimum of 8 weeks and 240 total working hours.
3. Students must submit an internship approval form to the department chair at least 3 weeks prior to the start date.

## Section 4: Academic Integrity & Generative AI Policy
Students may use AI assistance for research and debugging provided all assistance is disclosed in project documentation. Automated code submission without comprehension is strictly prohibited.
"""
        doc = KnowledgeDocument(
            title="University Academic Handbook 2026-2027",
            doc_type="handbook",
            department="Academic Affairs",
            status="active",
        )
        db.add(doc)
        await db.commit()
        await db.refresh(doc)

        # Ingest into RAG pipeline
        chunks_created = await active_rag_service.ingest_document(
            document_id=doc.id,
            content=handbook_content,
            metadata={"title": doc.title, "department": doc.department, "doc_type": doc.doc_type},
        )
        print(f"  ✓ Ingested official university handbook into RAG ({chunks_created} semantic chunks embedded)")

    print("🎉 Database seeding completed successfully!")


if __name__ == "__main__":
    asyncio.run(seed_database())

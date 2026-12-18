import asyncio
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.db.models.user import User, StudentProfile, KnowledgeDocument, KnowledgeChunk, CareerOpportunity, Roadmap, Schedule


async def run_seed():
    async with AsyncSessionLocal() as db:
        # 1. Admin user
        res = await db.execute(select(User).where(User.email == "admin@university.edu"))
        if not res.scalar_one_or_none():
            admin = User(
                email="admin@university.edu",
                hashed_password=get_password_hash("AdminPass123!"),
                full_name="System Administrator",
                role="admin",
                is_active=True,
                is_verified=True,
            )
            db.add(admin)

        # 2. Demo student user
        res = await db.execute(select(User).where(User.email == "student@university.edu"))
        student = res.scalar_one_or_none()
        if not student:
            student = User(
                email="student@university.edu",
                hashed_password=get_password_hash("StudentPass123!"),
                full_name="Sarah Chen",
                role="student",
                is_active=True,
                is_verified=True,
            )
            db.add(student)
            await db.flush()

            profile = StudentProfile(
                user_id=student.id,
                degree_program="Artificial Intelligence & Data Science",
                year=3,
                gpa="3.72",
                skills=["Python", "SQL", "Linear Algebra", "Data Structures"],
                interests=["Deep Learning", "Computer Vision", "NLP"],
                goals=["Master PyTorch & Transformers", "Secure Summer 2025 AI Internship"],
                availability={"weekly_study_hours": 15, "preferred_times": ["evening", "weekend"]},
                learning_prefs={"pace": "moderate", "format": "project-based"},
            )
            db.add(profile)
            await db.flush()

            # Add demo roadmap
            roadmap = Roadmap(
                student_id=profile.id,
                title="AI & Machine Learning Career Roadmap",
                description="Comprehensive 3-phase roadmap towards summer AI engineering roles.",
                status="active",
                courses=[
                    {"code": "CS301", "name": "Artificial Intelligence Fundamentals", "status": "completed", "grade": "A"},
                    {"code": "CS402", "name": "Deep Learning & Neural Networks", "status": "in_progress"},
                    {"code": "CS415", "name": "Natural Language Processing", "status": "planned"},
                    {"code": "MATH204", "name": "Linear Algebra & Optimization", "status": "completed", "grade": "A-"},
                ],
                milestones=[
                    {"id": "m1", "title": "Milestone 1: Mathematical Foundations & Scikit-Learn", "status": "completed", "estimated_hours": 30},
                    {"id": "m2", "title": "Milestone 2: PyTorch Deep Learning & CNNs", "status": "in_progress", "estimated_hours": 40},
                    {"id": "m3", "title": "Milestone 3: Transformers, LLMs & Deployment", "status": "planned", "estimated_hours": 35},
                ]
            )
            db.add(roadmap)

            # Add demo schedule
            schedule = Schedule(
                student_id=profile.id,
                title="Spring 2025 Weekly Study Schedule",
                week_start="2025-02-17",
                slots=[
                    {"day": "Monday", "time": "18:00 - 20:00", "title": "Deep Learning & PyTorch Practice", "type": "study"},
                    {"day": "Tuesday", "time": "19:00 - 21:00", "title": "CS402 Assignment & Lab", "type": "assignment"},
                    {"day": "Thursday", "time": "18:00 - 20:00", "title": "Linear Algebra & Optimization Review", "type": "review"},
                    {"day": "Saturday", "time": "10:00 - 13:00", "title": "Kaggle Project Deep Work", "type": "project"},
                ]
            )
            db.add(schedule)

        # 3. Knowledge Documents
        k_res = await db.execute(select(KnowledgeDocument))
        if len(k_res.scalars().all()) == 0:
            docs = [
                KnowledgeDocument(
                    title="University Academic Regulations & Credit Policies",
                    category="Academic Policy",
                    content="Students are allowed to enroll in up to 18 credit hours per semester. A minimum CGPA of 2.0 is required to maintain good academic standing. For course prerequisite overrides, department chair approval is required before the end of add/drop week.",
                    source_url="https://university.edu/handbook/regulations"
                ),
                KnowledgeDocument(
                    title="Artificial Intelligence Concentration Requirements & Prerequisites",
                    category="Curriculum",
                    content="The AI Concentration requires prerequisite completion of CS201 (Data Structures), MATH204 (Linear Algebra), and STAT201 (Probability & Statistics). Core courses include CS402 (Deep Learning) and CS405 (Computer Vision).",
                    source_url="https://university.edu/curriculum/ai"
                ),
                KnowledgeDocument(
                    title="Official Internship & Co-op Guidelines for Credit",
                    category="Career Guidelines",
                    content="To earn 3 academic credits for a summer internship, students must complete at least 240 hours of supervised work, submit bi-weekly activity logs, and present a final technical report approved by their faculty advisor.",
                    source_url="https://university.edu/career/internships"
                ),
            ]
            for doc in docs:
                db.add(doc)
                await db.flush()
                # Create chunks
                chunk = KnowledgeChunk(
                    document_id=doc.id,
                    chunk_index=0,
                    content=doc.content or "",
                )
                db.add(chunk)

        # 4. Career Opportunities
        c_res = await db.execute(select(CareerOpportunity))
        if len(c_res.scalars().all()) == 0:
            opps = [
                CareerOpportunity(
                    title="AI Research Intern (Computer Vision & Generative AI)",
                    company="Microsoft Research",
                    location="Cairo / Hybrid",
                    opportunity_type="internship",
                    description="Join our team exploring multimodal foundation models and computer vision pipelines.",
                    required_skills=["Python", "PyTorch", "Computer Vision", "Linear Algebra"],
                    deadline="2025-04-15",
                    url="https://careers.microsoft.com"
                ),
                CareerOpportunity(
                    title="Machine Learning Engineering Intern",
                    company="Google DeepMind",
                    location="Remote / Hybrid",
                    opportunity_type="internship",
                    description="Work alongside researchers to train and evaluate large-scale neural network architectures.",
                    required_skills=["Python", "TensorFlow", "PyTorch", "Algorithms"],
                    deadline="2025-04-01",
                    url="https://careers.google.com"
                ),
                CareerOpportunity(
                    title="Autonomous Driving AI Intern",
                    company="Valeo Egypt",
                    location="Smart Village, Cairo",
                    opportunity_type="internship",
                    description="Develop embedded computer vision and deep learning perception models for ADAS systems.",
                    required_skills=["Python", "C++", "OpenCV", "Deep Learning"],
                    deadline="2025-05-01",
                    url="https://valeo.com/careers"
                ),
                CareerOpportunity(
                    title="Data Science & ML Intern",
                    company="Instabug",
                    location="Cairo, Egypt",
                    opportunity_type="internship",
                    description="Analyze telemetry data and build anomaly detection models for mobile app crashes.",
                    required_skills=["Python", "SQL", "Scikit-Learn", "Data Analysis"],
                    deadline="2025-04-30",
                    url="https://instabug.com/careers"
                ),
                CareerOpportunity(
                    title="Software Development Engineer Intern",
                    company="Amazon",
                    location="Cairo / Tech Hub",
                    opportunity_type="internship",
                    description="Design scalable microservices and build resilient cloud systems with AWS.",
                    required_skills=["Java", "Python", "Data Structures", "System Design"],
                    deadline="2025-05-15",
                    url="https://amazon.jobs"
                ),
            ]
            for opp in opps:
                db.add(opp)

        await db.commit()
        print("[OK] Database seeded successfully!")


if __name__ == "__main__":
    asyncio.run(run_seed())

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from database import engine, Base
from models import Student, Skill, TargetRole, Milestone, WeeklyScore, RoadmapCompletion  # noqa: F401 — ensures tables are registered
from routers import students, resume, skills, score, skill_gap, roadmap, targets, progress
from routers import adaption

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CareerLens AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(students.router)
app.include_router(resume.router)
app.include_router(skills.router)
app.include_router(score.router)
app.include_router(skill_gap.router)
app.include_router(roadmap.router)
app.include_router(targets.router)
app.include_router(progress.router)
app.include_router(adaption.router)


@app.get("/")
def root():
    return {"message": "CareerLens AI API is running", "docs": "/docs"}


@app.post("/seed", tags=["Dev"], status_code=201)
def seed_demo_data():
    """Populate the DB with a demo student for frontend development."""
    from database import SessionLocal
    db = SessionLocal()
    try:
        if db.query(Student).filter(Student.email == "arjun.sharma@college.edu").first():
            return {"message": "Demo data already seeded"}

        student = Student(
            name="Arjun Sharma", email="arjun.sharma@college.edu",
            phone="+91 98765 43210", college="IIT Roorkee",
            branch="CSE", cgpa=8.4, grad_year=2026,
        )
        db.add(student)
        db.flush()

        skills_data = [
            ("Python", 80), ("React", 78), ("SQL", 65), ("Git", 75),
            ("REST APIs", 70), ("Docker", 55), ("Machine Learning", 50),
        ]
        for name, prof in skills_data:
            db.add(Skill(student_id=student.id, name=name, proficiency=prof, source="manual"))

        db.add(TargetRole(student_id=student.id, company="Google",    role="SDE-1",             is_primary=True))
        db.add(TargetRole(student_id=student.id, company="Microsoft", role="SDE-1",             is_primary=False))
        db.add(TargetRole(student_id=student.id, company="Flipkart",  role="Software Engineer", is_primary=False))

        milestones_data = [
            ("Profile Completed",         True,  "Aug 1"),
            ("Resume Uploaded & Parsed",  True,  "Aug 3"),
            ("Target Role Set",           True,  "Aug 5"),
            ("Phase 1 Roadmap Completed", True,  "Aug 20"),
            ("Score Crossed 70",          True,  "Sep 10"),
            ("Phase 2 Roadmap Completed", False, "Oct 15"),
            ("Mock Interview — Round 1",  False, "Nov 1"),
            ("Score Crossed 85",          False, "Nov 20"),
        ]
        for title, done, date in milestones_data:
            db.add(Milestone(student_id=student.id, title=title, is_done=done, target_date=date))

        weekly = [("W1",52),("W2",55),("W3",58),("W4",60),("W5",63),("W6",67),("W7",70),("W8",72)]
        for label, sc in weekly:
            db.add(WeeklyScore(student_id=student.id, week_label=label, score=sc))

        db.commit()
        return {"message": "Demo data seeded", "student_id": student.id}
    finally:
        db.close()

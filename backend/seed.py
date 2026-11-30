from database import SessionLocal, engine, Base
from models import Student, Skill, TargetRole, Milestone, WeeklyScore

Base.metadata.create_all(bind=engine)
db = SessionLocal()

existing = db.query(Student).filter(Student.email == "arjun.sharma@college.edu").first()
if existing:
    print(f"Demo student already exists with ID: {existing.id}")
    db.close()
    exit()

student = Student(
    name="Arjun Sharma",
    email="arjun.sharma@college.edu",
    phone="+91 98765 43210",
    college="IIT Roorkee",
    branch="CSE",
    cgpa=8.4,
    grad_year=2026,
)
db.add(student)
db.flush()
print(f"Created student ID: {student.id}")

for name, prof in [("Python",80),("React",78),("SQL",65),("Git",75),("REST APIs",70),("Docker",55),("Machine Learning",50)]:
    db.add(Skill(student_id=student.id, name=name, proficiency=prof, source="manual"))

db.add(TargetRole(student_id=student.id, company="Google",    role="SDE-1",             is_primary=True))
db.add(TargetRole(student_id=student.id, company="Microsoft", role="SDE-1",             is_primary=False))
db.add(TargetRole(student_id=student.id, company="Flipkart",  role="Software Engineer", is_primary=False))

for title, done, date in [
    ("Profile Completed",         True,  "Aug 1"),
    ("Resume Uploaded and Parsed",True,  "Aug 3"),
    ("Target Role Set",           True,  "Aug 5"),
    ("Phase 1 Roadmap Completed", True,  "Aug 20"),
    ("Score Crossed 70",          True,  "Sep 10"),
    ("Phase 2 Roadmap Completed", False, "Oct 15"),
    ("Mock Interview Round 1",    False, "Nov 1"),
    ("Score Crossed 85",          False, "Nov 20"),
]:
    db.add(Milestone(student_id=student.id, title=title, is_done=done, target_date=date))

for label, sc in [("W1",52),("W2",55),("W3",58),("W4",60),("W5",63),("W6",67),("W7",70),("W8",72)]:
    db.add(WeeklyScore(student_id=student.id, week_label=label, score=sc))

db.commit()
print("Seed complete.")
print(f"  Skills:        {len(student.skills)}")
print(f"  Targets:       {len(student.target_roles)}")
print(f"  Milestones:    {len(student.milestones)}")
print(f"  Weekly scores: {len(student.weekly_scores)}")
db.close()

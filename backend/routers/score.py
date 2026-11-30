from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student
from schemas import CareerScoreOut, ScoreBreakdown

router = APIRouter(prefix="/students/{student_id}/score", tags=["Career Score"])

# Required skills per category with their weights
CATEGORIES: dict[str, list[str]] = {
    "DSA & Algorithms":  ["Data Structures", "Algorithms", "Python", "Java", "C++"],
    "System Design":     ["System Design", "Databases", "SQL", "PostgreSQL", "MongoDB"],
    "Projects":          ["Git", "Docker", "REST APIs", "FastAPI", "Django", "React"],
    "Communication":     [],   # profile completeness proxy
    "Aptitude":          ["Mathematics", "Logic"],
    "Domain Knowledge":  ["Machine Learning", "Deep Learning", "AWS", "Linux"],
}

SCORE_LABELS = {
    range(0,  50): "Low Readiness",
    range(50, 70): "Moderate Readiness",
    range(70, 85): "Good Readiness",
    range(85, 101): "High Readiness",
}


def get_label(score: int) -> str:
    for r, label in SCORE_LABELS.items():
        if score in r:
            return label
    return "Unknown"


@router.get("/", response_model=CareerScoreOut)
def get_score(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student_skills = {s.name.lower(): s.proficiency for s in student.skills}
    breakdown = []

    for category, required_skills in CATEGORIES.items():
        if not required_skills:
            # Communication: score based on profile completeness
            fields = [student.phone, student.college, student.branch, student.cgpa, student.grad_year]
            filled = sum(1 for f in fields if f is not None)
            cat_score = int((filled / len(fields)) * 100)
        else:
            matched = [student_skills.get(s.lower(), 0) for s in required_skills]
            cat_score = int(sum(matched) / len(required_skills))

        breakdown.append(ScoreBreakdown(category=category, score=min(cat_score, 100)))

    overall = int(sum(b.score for b in breakdown) / len(breakdown))
    return CareerScoreOut(overall=overall, label=get_label(overall), breakdown=breakdown)

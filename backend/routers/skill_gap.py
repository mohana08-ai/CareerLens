from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student
from schemas import SkillGapOut, SkillGapItem

router = APIRouter(prefix="/students/{student_id}/skill-gap", tags=["Skill Gap"])

# Role → required skills with minimum proficiency thresholds
ROLE_REQUIREMENTS: dict[str, dict[str, int]] = {
    "default": {
        "DSA": 85, "System Design": 80, "SQL": 70,
        "Git": 65, "REST APIs": 70, "Python": 75,
    },
    "sde-1": {
        "DSA": 90, "System Design": 85, "Python": 80,
        "SQL": 75, "OS Concepts": 70, "Networking": 65,
        "Git": 70, "REST APIs": 75,
    },
    "data engineer": {
        "SQL": 90, "Python": 85, "Spark": 75,
        "ETL": 70, "AWS": 65, "Docker": 60,
    },
    "ml engineer": {
        "Python": 90, "Machine Learning": 85, "Deep Learning": 75,
        "TensorFlow": 70, "NumPy": 70, "Pandas": 70,
    },
    "frontend engineer": {
        "React": 90, "JavaScript": 85, "TypeScript": 75,
        "CSS": 70, "Git": 65, "REST APIs": 70,
    },
}


def normalize_role(role: str) -> str:
    return role.lower().strip()


@router.get("/", response_model=SkillGapOut)
def get_skill_gap(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    primary = next((t for t in student.target_roles if t.is_primary), None)
    if not primary:
        primary_role, primary_company = "SDE-1", "General"
    else:
        primary_role, primary_company = primary.role, primary.company

    requirements = ROLE_REQUIREMENTS.get(normalize_role(primary_role), ROLE_REQUIREMENTS["default"])
    student_skills = {s.name.lower(): s.proficiency for s in student.skills}

    gaps: list[SkillGapItem] = []
    for skill, required in requirements.items():
        current = student_skills.get(skill.lower(), 0)
        if current >= required:
            status = "met"
        elif current >= required * 0.6:
            status = "partial"
        else:
            status = "missing"
        gaps.append(SkillGapItem(skill=skill, required=required, current=current, status=status))

    return SkillGapOut(
        target_role=primary_role,
        target_company=primary_company,
        gaps=gaps,
        met=sum(1 for g in gaps if g.status == "met"),
        partial=sum(1 for g in gaps if g.status == "partial"),
        missing=sum(1 for g in gaps if g.status == "missing"),
    )

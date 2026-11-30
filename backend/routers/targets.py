from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student, TargetRole
from schemas import TargetRoleCreate, TargetRoleOut

router = APIRouter(prefix="/students/{student_id}/targets", tags=["Target Roles"])

ROLE_REQUIREMENTS: dict[str, dict[str, int]] = {
    "software development engineer": {"DSA": 90, "System Design": 85, "Python": 80, "SQL": 75, "Git": 70, "REST APIs": 75},
    "sde-1":                         {"DSA": 90, "System Design": 85, "Python": 80, "SQL": 75, "Git": 70, "REST APIs": 75},
    "data engineer":                 {"SQL": 90, "Python": 85, "Docker": 70, "AWS": 65, "Git": 65},
    "ml engineer":                   {"Python": 90, "Machine Learning": 85, "Deep Learning": 75, "Pandas": 70, "NumPy": 70},
    "frontend engineer":             {"React": 90, "JavaScript": 85, "Git": 65, "REST APIs": 70},
    "software engineer":             {"DSA": 80, "Python": 75, "SQL": 70, "Git": 65, "REST APIs": 70},
    "backend engineer":              {"Python": 85, "SQL": 80, "Docker": 70, "REST APIs": 80, "Git": 70},
    "graduate engineer":             {"DSA": 75, "Python": 70, "SQL": 65, "Git": 65},
}
DEFAULT_REQ = {"DSA": 80, "Python": 75, "SQL": 70, "Git": 65, "REST APIs": 70}


def calc_match(student_skills: dict[str, int], role: str) -> int:
    reqs = ROLE_REQUIREMENTS.get(role.lower().strip(), DEFAULT_REQ)
    scores = []
    for skill, required in reqs.items():
        current = student_skills.get(skill.lower(), 0)
        scores.append(min(current / required, 1.0))
    return int((sum(scores) / len(scores)) * 100) if scores else 0


def enrich(target: TargetRole, student_skills: dict[str, int]) -> TargetRoleOut:
    return TargetRoleOut(
        id=target.id,
        company=target.company,
        role=target.role,
        is_primary=target.is_primary,
        match_pct=calc_match(student_skills, target.role),
    )


@router.get("/", response_model=list[TargetRoleOut])
def list_targets(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    skills = {s.name.lower(): s.proficiency for s in student.skills}
    return [enrich(t, skills) for t in student.target_roles]


@router.post("/", response_model=TargetRoleOut, status_code=201)
def add_target(student_id: int, payload: TargetRoleCreate, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    if payload.is_primary:
        for t in student.target_roles:
            t.is_primary = False
    target = TargetRole(student_id=student_id, **payload.model_dump())
    db.add(target)
    db.commit()
    db.refresh(target)
    skills = {s.name.lower(): s.proficiency for s in student.skills}
    return enrich(target, skills)


@router.patch("/{target_id}/set-primary", response_model=TargetRoleOut)
def set_primary(student_id: int, target_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    for t in student.target_roles:
        t.is_primary = (t.id == target_id)
    db.commit()
    target = db.get(TargetRole, target_id)
    skills = {s.name.lower(): s.proficiency for s in student.skills}
    return enrich(target, skills)


@router.delete("/{target_id}", status_code=204)
def delete_target(student_id: int, target_id: int, db: Session = Depends(get_db)):
    target = db.get(TargetRole, target_id)
    if not target or target.student_id != student_id:
        raise HTTPException(status_code=404, detail="Target not found")
    db.delete(target)
    db.commit()

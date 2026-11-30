from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student, Skill
from schemas import SkillCreate, SkillOut

router = APIRouter(prefix="/students/{student_id}/skills", tags=["Skills"])


@router.get("/", response_model=list[SkillOut])
def list_skills(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student.skills


@router.post("/", response_model=SkillOut, status_code=201)
def add_skill(student_id: int, payload: SkillCreate, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    skill = Skill(student_id=student_id, **payload.model_dump())
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.delete("/{skill_id}", status_code=204)
def delete_skill(student_id: int, skill_id: int, db: Session = Depends(get_db)):
    skill = db.get(Skill, skill_id)
    if not skill or skill.student_id != student_id:
        raise HTTPException(status_code=404, detail="Skill not found")
    db.delete(skill)
    db.commit()

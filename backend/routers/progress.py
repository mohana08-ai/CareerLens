from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student, Milestone, WeeklyScore
from schemas import MilestoneOut, WeeklyScoreOut

router = APIRouter(prefix="/students/{student_id}/progress", tags=["Progress"])


@router.get("/milestones", response_model=list[MilestoneOut])
def list_milestones(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student.milestones


@router.patch("/milestones/{milestone_id}/toggle", response_model=MilestoneOut)
def toggle_milestone(student_id: int, milestone_id: int, db: Session = Depends(get_db)):
    milestone = db.get(Milestone, milestone_id)
    if not milestone or milestone.student_id != student_id:
        raise HTTPException(status_code=404, detail="Milestone not found")
    milestone.is_done = not milestone.is_done
    db.commit()
    db.refresh(milestone)
    return milestone


@router.get("/weekly-scores", response_model=list[WeeklyScoreOut])
def weekly_scores(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student.weekly_scores


@router.post("/weekly-scores", response_model=WeeklyScoreOut, status_code=201)
def add_weekly_score(student_id: int, week_label: str, score: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    entry = WeeklyScore(student_id=student_id, week_label=week_label, score=score)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

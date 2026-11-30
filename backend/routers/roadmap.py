import re
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student, RoadmapCompletion
from schemas import RoadmapOut, RoadmapPhase, RoadmapTask

router = APIRouter(prefix="/students/{student_id}/roadmap", tags=["Roadmap"])

BASE_ROADMAP = [
    {
        "phase": "Phase 1 — Foundation",
        "duration": "Weeks 1–4",
        "tasks": [
            {"title": "Arrays, Strings & Hashing",   "resource": "LeetCode"},
            {"title": "Linked Lists & Stacks/Queues", "resource": "NeetCode"},
            {"title": "Basic SQL Queries",            "resource": "SQLZoo"},
        ],
    },
    {
        "phase": "Phase 2 — Core DSA",
        "duration": "Weeks 5–10",
        "tasks": [
            {"title": "Trees & Graphs",               "resource": "LeetCode"},
            {"title": "Dynamic Programming Basics",   "resource": "Striver"},
            {"title": "Recursion & Backtracking",     "resource": "NeetCode"},
        ],
    },
    {
        "phase": "Phase 3 — System Design",
        "duration": "Weeks 11–16",
        "tasks": [
            {"title": "HLD — Scalability Concepts",   "resource": "Grokking"},
            {"title": "LLD — Design Patterns",        "resource": "Refactoring Guru"},
            {"title": "Mock System Design Interviews", "resource": "Pramp"},
        ],
    },
    {
        "phase": "Phase 4 — Interview Prep",
        "duration": "Weeks 17–20",
        "tasks": [
            {"title": "Mock Coding Interviews",        "resource": "Pramp"},
            {"title": "Behavioral Interview Prep",     "resource": "Big Interview"},
            {"title": "Company-specific Problem Sets", "resource": "LeetCode"},
        ],
    },
]


def slugify(title: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def build_roadmap(student_id: int, completed_keys: set[str]) -> RoadmapOut:
    phases = []
    total_tasks = done_tasks = 0

    for i, phase_data in enumerate(BASE_ROADMAP):
        tasks = []
        for t in phase_data["tasks"]:
            key  = slugify(t["title"])
            done = key in completed_keys
            tasks.append(RoadmapTask(task_key=key, title=t["title"], resource=t["resource"], done=done))
            total_tasks += 1
            if done:
                done_tasks += 1

        phase_done = all(t.done for t in tasks)
        phase_any  = any(t.done for t in tasks)
        status = "completed" if phase_done else ("active" if phase_any or i == 0 else "upcoming")

        phases.append(RoadmapPhase(
            phase=phase_data["phase"],
            duration=phase_data["duration"],
            status=status,
            tasks=tasks,
        ))

    pct = int((done_tasks / total_tasks) * 100) if total_tasks else 0
    return RoadmapOut(phases=phases, total_tasks=total_tasks, done_tasks=done_tasks, progress_pct=pct)


@router.get("/", response_model=RoadmapOut)
def get_roadmap(student_id: int, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    completed_keys = {c.task_key for c in student.roadmap_completions}
    return build_roadmap(student_id, completed_keys)


@router.post("/toggle/{task_key}", response_model=RoadmapOut)
def toggle_task(student_id: int, task_key: str, db: Session = Depends(get_db)):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    existing = db.query(RoadmapCompletion).filter_by(student_id=student_id, task_key=task_key).first()
    if existing:
        db.delete(existing)
    else:
        db.add(RoadmapCompletion(student_id=student_id, task_key=task_key))
    db.commit()

    completed_keys = {c.task_key for c in student.roadmap_completions}
    return build_roadmap(student_id, completed_keys)

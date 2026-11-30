import os
import io
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Student, Skill
from schemas import SkillOut

router = APIRouter(prefix="/resume", tags=["Resume"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

SKILL_KEYWORDS: dict[str, str] = {
    "python": "Python", "java": "Java", "javascript": "JavaScript",
    "typescript": "TypeScript", "react": "React", "node.js": "Node.js",
    "fastapi": "FastAPI", "django": "Django", "flask": "Flask",
    "sql": "SQL", "mysql": "MySQL", "postgresql": "PostgreSQL",
    "mongodb": "MongoDB", "docker": "Docker", "kubernetes": "Kubernetes",
    "git": "Git", "linux": "Linux", "aws": "AWS", "azure": "Azure",
    "machine learning": "Machine Learning", "deep learning": "Deep Learning",
    "tensorflow": "TensorFlow", "pytorch": "PyTorch", "pandas": "Pandas",
    "numpy": "NumPy", "rest api": "REST APIs", "graphql": "GraphQL",
    "c++": "C++", "golang": "Go", "rust": "Rust", "spring": "Spring Boot",
    "data structures": "Data Structures", "algorithms": "Algorithms",
    "system design": "System Design", "os concepts": "OS Concepts",
}


def extract_text_from_pdf(data: bytes) -> str:
    try:
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(data))
        return " ".join(page.extract_text() or "" for page in reader.pages)
    except Exception:
        return data.decode("utf-8", errors="ignore")


def extract_text_from_docx(data: bytes) -> str:
    try:
        import docx
        doc = docx.Document(io.BytesIO(data))
        return " ".join(p.text for p in doc.paragraphs)
    except Exception:
        return data.decode("utf-8", errors="ignore")


def extract_skills(text: str) -> list[str]:
    text_lower = text.lower()
    return [name for keyword, name in SKILL_KEYWORDS.items() if keyword in text_lower]


@router.post("/{student_id}/upload", response_model=list[SkillOut])
async def upload_resume(
    student_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    content_type = file.content_type or ""
    is_pdf  = content_type == "application/pdf" or file.filename.endswith(".pdf")
    is_docx = "wordprocessingml" in content_type or file.filename.endswith(".docx")

    if not is_pdf and not is_docx:
        raise HTTPException(status_code=400, detail="Only PDF or DOCX files are accepted")

    file_data = await file.read()
    file_path = os.path.join(UPLOAD_DIR, f"{student_id}_{file.filename}")
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(file_data)

    student.resume_path = file_path
    db.commit()

    text = extract_text_from_pdf(file_data) if is_pdf else extract_text_from_docx(file_data)
    extracted = extract_skills(text)

    for skill in list(student.skills):
        if skill.source == "resume":
            db.delete(skill)

    new_skills = []
    for name in extracted:
        skill = Skill(student_id=student_id, name=name, proficiency=60, source="resume")
        db.add(skill)
        new_skills.append(skill)

    db.commit()
    for s in new_skills:
        db.refresh(s)

    return new_skills

from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base


class Student(Base):
    __tablename__ = "students"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    email      = Column(String, unique=True, index=True, nullable=False)
    phone      = Column(String)
    college    = Column(String)
    branch     = Column(String)
    cgpa       = Column(Float)
    grad_year  = Column(Integer)
    resume_path = Column(String)

    skills               = relationship("Skill",              back_populates="student", cascade="all, delete")
    target_roles         = relationship("TargetRole",         back_populates="student", cascade="all, delete")
    milestones           = relationship("Milestone",          back_populates="student", cascade="all, delete")
    weekly_scores        = relationship("WeeklyScore",        back_populates="student", cascade="all, delete")
    roadmap_completions  = relationship("RoadmapCompletion",  back_populates="student", cascade="all, delete")


class Skill(Base):
    __tablename__ = "skills"

    id          = Column(Integer, primary_key=True, index=True)
    student_id  = Column(Integer, ForeignKey("students.id"), nullable=False)
    name        = Column(String, nullable=False)
    proficiency = Column(Integer, default=50)   # 0–100
    source      = Column(String, default="manual")  # manual | resume

    student = relationship("Student", back_populates="skills")


class TargetRole(Base):
    __tablename__ = "target_roles"

    id          = Column(Integer, primary_key=True, index=True)
    student_id  = Column(Integer, ForeignKey("students.id"), nullable=False)
    company     = Column(String, nullable=False)
    role        = Column(String, nullable=False)
    is_primary  = Column(Boolean, default=False)

    student = relationship("Student", back_populates="target_roles")


class Milestone(Base):
    __tablename__ = "milestones"

    id          = Column(Integer, primary_key=True, index=True)
    student_id  = Column(Integer, ForeignKey("students.id"), nullable=False)
    title       = Column(String, nullable=False)
    is_done     = Column(Boolean, default=False)
    target_date = Column(String)

    student = relationship("Student", back_populates="milestones")


class WeeklyScore(Base):
    __tablename__ = "weekly_scores"

    id          = Column(Integer, primary_key=True, index=True)
    student_id  = Column(Integer, ForeignKey("students.id"), nullable=False)
    week_label  = Column(String, nullable=False)
    score       = Column(Integer, nullable=False)

    student = relationship("Student", back_populates="weekly_scores")


class RoadmapCompletion(Base):
    __tablename__ = "roadmap_completions"
    __table_args__ = (UniqueConstraint("student_id", "task_key"),)

    id         = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    task_key   = Column(String, nullable=False)   # slugified task title

    student = relationship("Student", back_populates="roadmap_completions")

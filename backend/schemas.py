from pydantic import BaseModel, EmailStr
from typing import Optional


# ── Student ──────────────────────────────────────────────────────────────────

class StudentCreate(BaseModel):
    name:      str
    email:     str
    phone:     Optional[str] = None
    college:   Optional[str] = None
    branch:    Optional[str] = None
    cgpa:      Optional[float] = None
    grad_year: Optional[int] = None


class StudentUpdate(BaseModel):
    name:      Optional[str] = None
    phone:     Optional[str] = None
    college:   Optional[str] = None
    branch:    Optional[str] = None
    cgpa:      Optional[float] = None
    grad_year: Optional[int] = None


class StudentOut(BaseModel):
    id:          int
    name:        str
    email:       str
    phone:       Optional[str]
    college:     Optional[str]
    branch:      Optional[str]
    cgpa:        Optional[float]
    grad_year:   Optional[int]
    resume_path: Optional[str]

    model_config = {"from_attributes": True}


# ── Skill ─────────────────────────────────────────────────────────────────────

class SkillCreate(BaseModel):
    name:        str
    proficiency: Optional[int] = 50
    source:      Optional[str] = "manual"


class SkillOut(BaseModel):
    id:          int
    name:        str
    proficiency: int
    source:      str

    model_config = {"from_attributes": True}


# ── Target Role ───────────────────────────────────────────────────────────────

class TargetRoleCreate(BaseModel):
    company:    str
    role:       str
    is_primary: Optional[bool] = False


class TargetRoleOut(BaseModel):
    id:         int
    company:    str
    role:       str
    is_primary: bool
    match_pct:  int

    model_config = {"from_attributes": True}


# ── Milestone ─────────────────────────────────────────────────────────────────

class MilestoneOut(BaseModel):
    id:          int
    title:       str
    is_done:     bool
    target_date: Optional[str]

    model_config = {"from_attributes": True}


# ── Weekly Score ──────────────────────────────────────────────────────────────

class WeeklyScoreOut(BaseModel):
    week_label: str
    score:      int

    model_config = {"from_attributes": True}


# ── Career Score response ─────────────────────────────────────────────────────

class ScoreBreakdown(BaseModel):
    category: str
    score:    int


class CareerScoreOut(BaseModel):
    overall:   int
    label:     str
    breakdown: list[ScoreBreakdown]


# ── Skill Gap response ────────────────────────────────────────────────────────

class SkillGapItem(BaseModel):
    skill:    str
    required: int
    current:  int
    status:   str   # met | partial | missing


class SkillGapOut(BaseModel):
    target_role:    str
    target_company: str
    gaps:           list[SkillGapItem]
    met:            int
    partial:        int
    missing:        int


# ── Roadmap ───────────────────────────────────────────────────────────────────

class RoadmapTask(BaseModel):
    task_key: str
    title:    str
    resource: str
    done:     bool


class RoadmapPhase(BaseModel):
    phase:    str
    duration: str
    status:   str
    tasks:    list[RoadmapTask]


class RoadmapOut(BaseModel):
    phases:        list[RoadmapPhase]
    total_tasks:   int
    done_tasks:    int
    progress_pct:  int


# ── Adaption AI ───────────────────────────────────────────────────────────────

class AdaptionStatusOut(BaseModel):
    dataset_id:    str
    is_synced:     bool
    adaption_raw:  Optional[dict] = None
    error:         Optional[str]  = None


class AdaptionSyncOut(BaseModel):
    rows_downloaded: int
    cache_path:      str
    detected_schema: dict


class SkillInsight(BaseModel):
    skill:    str
    mentions: int


class SampleExample(BaseModel):
    instruction: str
    output:      str


class AdaptionRecommendOut(BaseModel):
    target_role:     str
    matched_count:   int
    skill_insights:  list[SkillInsight]
    roadmap_steps:   list[str]
    sample_examples: list[SampleExample]
    dataset_powered: bool
    message:         str

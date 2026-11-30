"""
Recommendation engine for CareerLens AI.

Dataset columns (CSV):
  enhanced_prompt      — student profile text containing "Target Role: <role>"
  enhanced_completion  — AI-generated markdown with skills, gaps, and roadmap steps
"""

import re
import logging
from collections import defaultdict

logger = logging.getLogger(__name__)

KNOWN_SKILLS = [
    "python", "java", "javascript", "typescript", "react", "node.js", "fastapi",
    "django", "flask", "sql", "mysql", "postgresql", "mongodb", "docker",
    "kubernetes", "git", "linux", "aws", "azure", "gcp", "machine learning",
    "deep learning", "tensorflow", "pytorch", "pandas", "numpy", "rest api",
    "graphql", "c++", "golang", "rust", "system design", "data structures",
    "algorithms", "dsa", "os concepts", "networking", "spring boot", "redis",
    "kafka", "spark", "hadoop", "tableau", "power bi", "excel", "scala",
    "huggingface", "nlp", "computer vision", "mlops", "ci/cd", "github actions",
    "terraform", "ansible", "elasticsearch", "cassandra", "dynamodb",
]


def _extract_target_role(prompt: str) -> str:
    """Extract 'Target Role: <value>' from the enhanced_prompt field."""
    m = re.search(r"Target Role:\s*(.+)", prompt, re.IGNORECASE)
    return m.group(1).strip() if m else ""


def _role_matches(prompt: str, target_role: str) -> bool:
    role_lower = target_role.lower()
    prompt_lower = prompt.lower()

    if role_lower in prompt_lower:
        return True

    aliases = {
        "sde-1":                         ["software development engineer", "sde", "software engineer", "backend engineer"],
        "software development engineer":  ["sde-1", "sde", "software engineer"],
        "software engineer":             ["sde", "software development", "backend"],
        "data engineer":                 ["data engineering", "etl engineer", "pipeline engineer"],
        "ml engineer":                   ["machine learning engineer", "ai engineer", "mlops engineer"],
        "frontend engineer":             ["frontend developer", "ui engineer", "react developer"],
        "backend engineer":              ["backend developer", "api engineer"],
        "nlp engineer":                  ["natural language processing", "nlp"],
        "data scientist":                ["data science", "ml scientist"],
    }
    for alias in aliases.get(role_lower, []):
        if alias in prompt_lower:
            return True
    return False


# Skills that must not be title-cased (acronyms / mixed-case names)
_DISPLAY_OVERRIDE = {
    "ci/cd": "CI/CD", "aws": "AWS", "gcp": "GCP", "azure": "Azure",
    "sql": "SQL", "nosql": "NoSQL", "dsa": "DSA", "rest api": "REST API",
    "graphql": "GraphQL", "c++": "C++", "golang": "Go", "node.js": "Node.js",
    "mlops": "MLOps", "nlp": "NLP", "os concepts": "OS Concepts",
    "huggingface": "HuggingFace", "github actions": "GitHub Actions",
    "power bi": "Power BI",
}


def _display_name(skill: str) -> str:
    return _DISPLAY_OVERRIDE.get(skill.lower(), skill.title())


def _extract_skills_from_text(text: str) -> list[str]:
    text_lower = text.lower()
    found = []
    for skill in KNOWN_SKILLS:
        if skill in text_lower:
            found.append(_display_name(skill))
    return list(dict.fromkeys(found))


def _extract_roadmap_steps(text: str) -> list[str]:
    """
    Extract numbered or bulleted steps from the completion markdown.
    Looks for patterns like '1. Step', '- Step', '* Step', '**Week N:**'.
    """
    steps = []

    # Week-based roadmap: "**Week 1:** ..." or "Week 1: ..."
    week_steps = re.findall(r"\*{0,2}Week\s*\d+[:\-–]\*{0,2}\s*(.+)", text, re.IGNORECASE)
    if week_steps:
        steps = [s.strip().rstrip("*").strip() for s in week_steps if len(s.strip()) > 5]

    # Numbered list: "1. ..." or "1) ..."
    if not steps:
        numbered = re.findall(r"(?:^|\n)\s*\d+[.)]\s*(.+)", text)
        steps = [s.strip() for s in numbered if len(s.strip()) > 5]

    # Bullet list: "- ..." or "* ..." or "• ..."
    if not steps:
        bulleted = re.findall(r"(?:^|\n)\s*[-•*]\s*(.+)", text)
        steps = [s.strip() for s in bulleted if len(s.strip()) > 5]

    # Sentence fallback
    if not steps and len(text) > 20:
        sentences = [s.strip() for s in re.split(r"[.\n]", text) if len(s.strip()) > 10]
        steps = sentences[:6]

    # Clean markdown bold markers
    steps = [re.sub(r"\*+", "", s).strip() for s in steps]
    return steps[:8]


def get_recommendations(
    rows: list[dict],
    target_role: str,
    student_skills: list[str],
    max_rows: int = 50,
) -> dict:
    """
    Scan dataset rows for examples matching the student's target role.
    Uses enhanced_prompt for role matching and enhanced_completion for
    skill + roadmap extraction.
    """
    if not rows:
        return {
            "matched_count": 0,
            "skill_insights": [],
            "roadmap_steps": [],
            "sample_examples": [],
            "dataset_powered": False,
        }

    matched_rows = []
    for row in rows:
        prompt = row.get("enhanced_prompt", "")
        if _role_matches(prompt, target_role):
            matched_rows.append(row)
        if len(matched_rows) >= max_rows:
            break

    if not matched_rows:
        logger.info(f"No dataset rows matched role: '{target_role}'")
        return {
            "matched_count": 0,
            "skill_insights": [],
            "roadmap_steps": [],
            "sample_examples": [],
            "dataset_powered": False,
        }

    logger.info(f"Adaption dataset: {len(matched_rows)} rows matched role '{target_role}'")

    skill_freq: dict[str, int] = defaultdict(int)
    all_steps: list[str] = []

    for row in matched_rows:
        completion = row.get("enhanced_completion", "")
        for s in _extract_skills_from_text(completion):
            skill_freq[s] += 1
        all_steps.extend(_extract_roadmap_steps(completion))

    student_skills_lower = {s.lower() for s in student_skills}
    skill_insights = [
        {"skill": skill, "mentions": count}
        for skill, count in sorted(skill_freq.items(), key=lambda x: -x[1])
        if skill.lower() not in student_skills_lower
    ][:10]

    seen: set[str] = set()
    unique_steps: list[str] = []
    for step in all_steps:
        key = step.lower()[:40]
        if key not in seen:
            seen.add(key)
            unique_steps.append(step)
        if len(unique_steps) >= 6:
            break

    sample_examples = []
    for row in matched_rows[:3]:
        prompt     = row.get("enhanced_prompt", "")
        completion = row.get("enhanced_completion", "")
        if prompt and completion:
            sample_examples.append({
                "instruction": prompt[:200],
                "output":      completion[:400],
            })

    return {
        "matched_count":   len(matched_rows),
        "skill_insights":  skill_insights,
        "roadmap_steps":   unique_steps,
        "sample_examples": sample_examples,
        "dataset_powered": True,
    }

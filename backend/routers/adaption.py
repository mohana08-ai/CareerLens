import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Student
from schemas import AdaptionStatusOut, AdaptionSyncOut, AdaptionRecommendOut
from services import adaption, recommender

router = APIRouter(prefix="/adaption", tags=["Adaption AI"])
logger = logging.getLogger(__name__)


@router.get("/status", response_model=AdaptionStatusOut)
def get_status():
    """
    Check the Adaption dataset status.
    Calls GET /datasets/{id}/status on the Adaption API and also reports
    whether the dataset has been downloaded and cached locally.
    """
    synced = adaption.is_synced()
    try:
        raw = adaption.check_status()
        return AdaptionStatusOut(
            dataset_id=adaption.DATASET_ID,
            is_synced=synced,
            adaption_raw=raw,
        )
    except EnvironmentError as e:
        # API key not configured — still report local sync state
        return AdaptionStatusOut(
            dataset_id=adaption.DATASET_ID,
            is_synced=synced,
            error=str(e),
        )
    except Exception as e:
        logger.error(f"Adaption status check failed: {e}")
        raise HTTPException(status_code=502, detail=f"Adaption API error: {str(e)}")


@router.post("/sync", response_model=AdaptionSyncOut)
def sync_dataset():
    """
    Download the dataset from Adaption and cache it to disk.
    Calls GET /datasets/{id}/download.
    Safe to call multiple times — overwrites the existing cache.
    """
    try:
        result = adaption.download_dataset()
        return AdaptionSyncOut(**result)
    except EnvironmentError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except TimeoutError as e:
        raise HTTPException(status_code=504, detail=str(e))
    except Exception as e:
        logger.error(f"Adaption sync failed: {e}")
        raise HTTPException(status_code=502, detail=f"Adaption download error: {str(e)}")


@router.get("/recommend/{student_id}", response_model=AdaptionRecommendOut)
def get_recommendations(student_id: int, db: Session = Depends(get_db)):
    """
    Return dataset-powered career recommendations for a student.

    Loads the cached Adaption dataset, finds rows matching the student's
    primary target role, and extracts:
      - Skills frequently required for that role (not yet in student's profile)
      - Suggested learning steps from dataset examples
      - Up to 3 sample instruction/output pairs for display

    Falls back gracefully if the dataset has not been synced yet.
    """
    student = db.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    primary = next((t for t in student.target_roles if t.is_primary), None)
    target_role = primary.role if primary else "Software Development Engineer"

    student_skills = [s.name for s in student.skills]

    rows = adaption.load_dataset()

    if not rows:
        return AdaptionRecommendOut(
            target_role=target_role,
            matched_count=0,
            skill_insights=[],
            roadmap_steps=[],
            sample_examples=[],
            dataset_powered=False,
            message="Dataset not synced yet. Ask an admin to call POST /adaption/sync.",
        )

    result = recommender.get_recommendations(
        rows=rows,
        target_role=target_role,
        student_skills=student_skills,
    )

    message = (
        f"Found {result['matched_count']} dataset examples for '{target_role}'. "
        f"Showing top skill gaps and learning steps from the Adaption dataset."
        if result["dataset_powered"]
        else f"No dataset examples matched role '{target_role}'. Try syncing the dataset."
    )

    return AdaptionRecommendOut(
        target_role=target_role,
        matched_count=result["matched_count"],
        skill_insights=result["skill_insights"],
        roadmap_steps=result["roadmap_steps"],
        sample_examples=result["sample_examples"],
        dataset_powered=result["dataset_powered"],
        message=message,
    )

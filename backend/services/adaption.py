"""
Adaption AI service for CareerLens AI.

Dataset format: CSV with columns enhanced_prompt, enhanced_completion.
Each row is a student profile + AI-generated career readiness response.
"""

import os
import csv
import json
import logging
import io
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

ADAPTION_BASE_URL = "https://api.prod.adaptionlabs.ai/api/v1"
DATASET_ID        = "e4a7f67e-e615-493f-9f39-ea868afd3476"
CACHE_DIR         = Path(__file__).parent.parent / "data"
CACHE_FILE        = CACHE_DIR / "career_readiness_roadmaps.json"
REQUEST_TIMEOUT   = 30

CACHE_DIR.mkdir(exist_ok=True)


def _get_api_key() -> str:
    key = os.getenv("ADAPTION_API_KEY", "").strip()
    if not key or key == "your_api_key_here":
        raise EnvironmentError(
            "ADAPTION_API_KEY is not set. Add it to backend/.env before using Adaption features."
        )
    return key


def _headers() -> dict[str, str]:
    return {"Authorization": f"Bearer {_get_api_key()}"}


def check_status() -> dict[str, Any]:
    url = f"{ADAPTION_BASE_URL}/datasets/{DATASET_ID}/status"
    try:
        with httpx.Client(timeout=REQUEST_TIMEOUT) as client:
            resp = client.get(url, headers=_headers())
            resp.raise_for_status()
            return resp.json()
    except httpx.TimeoutException:
        raise TimeoutError("Adaption API timed out while checking dataset status.")
    except httpx.HTTPStatusError as e:
        raise RuntimeError(f"Adaption API error {e.response.status_code}: {e.response.text}")


def download_dataset() -> dict[str, Any]:
    url = f"{ADAPTION_BASE_URL}/datasets/{DATASET_ID}/download"
    try:
        with httpx.Client(timeout=120) as client:
            resp = client.get(url, headers=_headers())
            resp.raise_for_status()

            content_type = resp.headers.get("content-type", "")
            rows = _parse_response(resp.text, content_type)

            CACHE_FILE.write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8")
            logger.info(f"Dataset cached to {CACHE_FILE} — {len(rows)} rows")

            schema = _inspect_schema(rows)
            return {
                "rows_downloaded": len(rows),
                "cache_path": str(CACHE_FILE),
                "detected_schema": schema,
            }

    except httpx.TimeoutException:
        raise TimeoutError("Adaption API timed out while downloading dataset.")
    except httpx.HTTPStatusError as e:
        raise RuntimeError(f"Adaption API error {e.response.status_code}: {e.response.text}")


def _parse_response(raw_text: str, content_type: str) -> list[dict]:
    """
    Handles CSV (text/csv), JSON array, and JSONL.
    The Adaption dataset uses CSV with columns: enhanced_prompt, enhanced_completion.
    """
    text = raw_text.strip()

    # CSV detection — by content-type or by header row
    if "csv" in content_type or text.startswith("enhanced_prompt"):
        reader = csv.DictReader(io.StringIO(text))
        rows = [dict(row) for row in reader]
        if rows:
            logger.info(f"Parsed as CSV — {len(rows)} rows, columns: {list(rows[0].keys())}")
            return rows

    # JSON array or envelope
    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            for key in ("data", "rows", "items", "examples", "records", "dataset"):
                if key in parsed and isinstance(parsed[key], list):
                    return parsed[key]
            return [parsed]
        if isinstance(parsed, list):
            return parsed
    except json.JSONDecodeError:
        pass

    # JSONL fallback
    rows = []
    for line in text.splitlines():
        line = line.strip()
        if line:
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    if rows:
        logger.info(f"Parsed as JSONL — {len(rows)} rows")
        return rows

    raise ValueError(
        f"Could not parse Adaption response. Content-Type: {content_type}. "
        f"First 200 chars: {text[:200]}"
    )


def _inspect_schema(rows: list[dict]) -> dict[str, Any]:
    if not rows:
        return {"fields": [], "sample": None}
    sample = rows[0]
    fields = {k: type(v).__name__ for k, v in sample.items()}
    logger.info(f"Dataset schema: {fields}")
    return {"fields": list(fields.keys()), "field_types": fields}


def load_dataset() -> list[dict]:
    if not CACHE_FILE.exists():
        logger.warning("Dataset cache not found. Call POST /adaption/sync first.")
        return []
    try:
        rows = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
        return rows if isinstance(rows, list) else []
    except Exception as e:
        logger.error(f"Failed to load cached dataset: {e}")
        return []


def is_synced() -> bool:
    return CACHE_FILE.exists() and CACHE_FILE.stat().st_size > 0

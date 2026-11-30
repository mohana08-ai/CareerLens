import os
import sys
import json
import httpx
from dotenv import load_dotenv

load_dotenv()

key = os.getenv("ADAPTION_API_KEY", "").strip()

print("=" * 60)
print("ADAPTION API KEY CHECK")
print("=" * 60)

if not key or key == "your_api_key_here":
    print("STATUS: NOT SET — .env still has placeholder value")
    print("ACTION NEEDED: Replace 'your_api_key_here' in backend/.env")
    sys.exit(1)

print(f"STATUS: SET (length={len(key)}, starts with: {key[:6]}...)")

BASE = "https://api.prod.adaptionlabs.ai/api/v1"
DATASET_ID = "e4a7f67e-e615-493f-9f39-ea868afd3476"
headers = {"Authorization": f"Bearer {key}"}

print("\n" + "=" * 60)
print("TEST 1: GET /datasets/{id}/status")
print("=" * 60)
try:
    r = httpx.get(f"{BASE}/datasets/{DATASET_ID}/status", headers=headers, timeout=30)
    print(f"HTTP Status: {r.status_code}")
    print(f"Response: {r.text[:500]}")
except Exception as e:
    print(f"ERROR: {e}")

print("\n" + "=" * 60)
print("TEST 2: GET /datasets/{id}/download  (first 500 chars)")
print("=" * 60)
try:
    r = httpx.get(f"{BASE}/datasets/{DATASET_ID}/download", headers=headers, timeout=60)
    print(f"HTTP Status: {r.status_code}")
    print(f"Content-Type: {r.headers.get('content-type', 'unknown')}")
    print(f"Content-Length: {r.headers.get('content-length', 'unknown')}")
    print(f"First 500 chars of body:\n{r.text[:500]}")
except Exception as e:
    print(f"ERROR: {e}")

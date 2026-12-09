"""Vercel entry point for the COSMOS API (the Vercel project whose Root Directory is the repo root).

The API code lives in backend/ and reads the corpus from data/processed/ (refreshed every Sunday by
.github/workflows/weekly-update.yml; each push redeploys this function with the new papers).
"""
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
os.environ.setdefault("DATA_MODE", "production")

from app.main import app  # noqa: E402  (FastAPI ASGI app, served by Vercel's Python runtime)

"""Zero-cost SQLite / Turso (libSQL) storage and precomputed analytics layer for COSMOS.

Supports:
- Local SQLite files (e.g. data/processed/cosmos.db) built offline by `python -m app.db.build`
- Remote Turso libSQL databases via TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (5 GB free tier)
"""
from .client import DBClient
from .store import DatabaseStore

__all__ = ["DBClient", "DatabaseStore"]

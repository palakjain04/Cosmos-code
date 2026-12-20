"""Unified SQLite (local) and Turso libSQL (remote HTTP Hrana v2) client.

Using Turso's HTTP pipeline over `httpx` keeps Vercel serverless deployments pure Python
with zero native C/Rust extension build issues and instant cold starts.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

import httpx


def _to_hrana_arg(v: Any) -> dict[str, Any]:
    if v is None:
        return {"type": "null"}
    if isinstance(v, bool):
        return {"type": "integer", "value": "1" if v else "0"}
    if isinstance(v, int):
        return {"type": "integer", "value": str(v)}
    if isinstance(v, float):
        return {"type": "float", "value": v}
    return {"type": "text", "value": str(v)}


def _from_hrana_val(cell: dict[str, Any]) -> Any:
    t = cell.get("type")
    if t == "null":
        return None
    if t == "integer":
        return int(cell["value"])
    if t == "float":
        return float(cell["value"])
    return cell.get("value")


class DBClient:
    """Thin query client supporting either a local SQLite path or a remote Turso URL."""

    def __init__(self, sqlite_path: Path | None = None, turso_url: str = "", auth_token: str = "", timeout: float = 15.0):
        self.sqlite_path = sqlite_path
        self.turso_url = turso_url.strip()
        self.auth_token = auth_token.strip()
        self._http: httpx.Client | None = None

        if self.turso_url:
            base = self.turso_url
            if base.startswith("libsql://"):
                base = "https://" + base[len("libsql://"):]
            self._pipeline_url = base.rstrip("/") + "/v2/pipeline"
            headers = {"Content-Type": "application/json"}
            if self.auth_token:
                headers["Authorization"] = f"Bearer {self.auth_token}"
            self._http = httpx.Client(timeout=timeout, headers=headers)
        elif sqlite_path is None:
            raise ValueError("Provide either sqlite_path or turso_url")

    @property
    def mode(self) -> str:
        return "turso" if self.turso_url else "sqlite"

    def close(self) -> None:
        if self._http is not None:
            self._http.close()

    def query(self, sql: str, params: list[Any] | tuple[Any, ...] = ()) -> list[dict[str, Any]]:
        if self._http is not None:
            body = {
                "requests": [
                    {"type": "execute", "stmt": {"sql": sql, "args": [_to_hrana_arg(p) for p in params]}},
                    {"type": "close"},
                ]
            }
            r = self._http.post(self._pipeline_url, json=body)
            r.raise_for_status()
            res = r.json()["results"][0]
            if res.get("type") == "error":
                raise RuntimeError(f"Turso SQL error: {res.get('error', {}).get('message', res)}")
            result = res["response"]["result"]
            cols = [c["name"] for c in result["cols"]]
            return [
                {cols[i]: _from_hrana_val(cell) for i, cell in enumerate(row)}
                for row in result.get("rows", [])
            ]

        assert self.sqlite_path is not None
        conn = sqlite3.connect(f"file:{self.sqlite_path}?mode=ro", uri=True)
        conn.row_factory = sqlite3.Row
        try:
            cur = conn.execute(sql, params)
            return [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()

    def query_one(self, sql: str, params: list[Any] | tuple[Any, ...] = ()) -> dict[str, Any] | None:
        rows = self.query(sql, params)
        return rows[0] if rows else None

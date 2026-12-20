"""SQL-backed query store for COSMOS (runs over local SQLite or remote Turso libSQL).

Serves paper lookup, FTS5 keyword search, faceted filtering, pagination, and precomputed
analytics snapshots without loading hundreds of thousands of papers into serverless RAM.
"""
from __future__ import annotations

import json
import re
from datetime import date, timedelta
from typing import Any

from ..schemas import (
    CorpusStats,
    CountrySummary,
    Domain,
    Facets,
    MissionSummary,
    Page,
    Paper,
    PaperDerived,
    PaperRow,
    Taxonomy,
    TopicLink,
    TopicSummary,
    TrendReport,
)
from .client import DBClient

_FTS_TOKEN = re.compile(r"[a-zA-Z0-9]+")


def _row_to_paper(row: dict[str, Any]) -> Paper:
    return Paper(
        paper_id=row["paper_id"],
        title=row["title"],
        abstract=row["abstract"],
        authors=json.loads(row["authors_json"]),
        publication_date=row["publication_date"],
        publication_year=int(row["publication_year"]),
        journal=row["journal"],
        conference=row["conference"],
        doi=row["doi"],
        source_url=row["source_url"],
        open_access_url=row["open_access_url"],
        country=row["country"],
        organizations=json.loads(row["organizations_json"]),
        citation_count=row["citation_count"],
        reference_count=row["reference_count"],
        research_type=row["research_type"],
        is_synthetic=bool(row["is_synthetic"]),
        derived=PaperDerived.model_validate(json.loads(row["derived_json"])),
    )


def _fts_query(q: str) -> str:
    tokens = _FTS_TOKEN.findall(q)
    return " OR ".join(f'"{t}"' for t in tokens[:16])


class DatabaseStore:
    def __init__(self, client: DBClient):
        self.db = client

    def _cached(self, key: str) -> Any | None:
        row = self.db.query_one("SELECT payload_json FROM precomputed_cache WHERE cache_key = ?", [key])
        return json.loads(row["payload_json"]) if row else None

    def count_papers(self) -> int:
        row = self.db.query_one("SELECT COUNT(*) AS n FROM papers")
        return int(row["n"]) if row else 0

    def get_paper(self, paper_id: str) -> Paper | None:
        row = self.db.query_one("SELECT * FROM papers WHERE paper_id = ?", [paper_id])
        return _row_to_paper(row) if row else None

    def recent(self, limit: int) -> list[Paper]:
        rows = self.db.query("SELECT * FROM papers ORDER BY publication_date DESC LIMIT ?", [limit])
        return [_row_to_paper(r) for r in rows]

    def new_papers(self, days: int, limit: int, today: str | None = None) -> list[Paper]:
        end_d = date.fromisoformat(today) if today else date.today()
        cutoff = (end_d - timedelta(days=days)).isoformat()
        end = end_d.isoformat()
        rows = self.db.query(
            "SELECT * FROM papers WHERE substr(publication_date, 1, 10) BETWEEN ? AND ? "
            "ORDER BY publication_date DESC LIMIT ?",
            [cutoff, end, limit],
        )
        return [_row_to_paper(r) for r in rows]

    def query_papers(
        self,
        *,
        q: str | None = None,
        year_from: int | None = None,
        year_to: int | None = None,
        country: list[str] | None = None,
        topic: list[str] | None = None,
        mission: list[str] | None = None,
        organization: list[str] | None = None,
        technology: list[str] | None = None,
        method: list[str] | None = None,
        sort: str | None = None,
        order: str | None = None,
        page: int = 1,
        page_size: int = 25,
    ) -> Page[PaperRow]:
        where: list[str] = []
        params: list[Any] = []
        joins: list[str] = []
        fts_expr = _fts_query(q) if (q and q.strip()) else ""

        if fts_expr:
            joins.append("JOIN papers_fts fts ON fts.paper_id = p.paper_id")
            where.append("papers_fts MATCH ?")
            params.append(fts_expr)
        if year_from is not None:
            where.append("p.publication_year >= ?")
            params.append(year_from)
        if year_to is not None:
            where.append("p.publication_year <= ?")
            params.append(year_to)
        if country:
            placeholders = ",".join("?" for _ in country)
            where.append(f"p.country IN ({placeholders})")
            params.extend(country)

        for kind, vals in (
            ("topic", topic),
            ("mission", mission),
            ("organization", organization),
            ("technology", technology),
            ("method", method),
        ):
            if vals:
                placeholders = ",".join("?" for _ in vals)
                where.append(
                    f"EXISTS (SELECT 1 FROM paper_facets pf WHERE pf.paper_id = p.paper_id "
                    f"AND pf.kind = ? AND pf.value IN ({placeholders}))"
                )
                params.append(kind)
                params.extend(vals)

        join_sql = " ".join(joins)
        where_sql = f"WHERE {' AND '.join(where)}" if where else ""

        total_row = self.db.query_one(f"SELECT COUNT(*) AS n FROM papers p {join_sql} {where_sql}", params)
        total = int(total_row["n"]) if total_row else 0

        dir_sql = "ASC" if order == "asc" else "DESC"
        if sort == "title":
            order_sql = f"p.title COLLATE NOCASE {dir_sql}"
        elif sort == "country":
            order_sql = f"(p.country IS NULL) ASC, p.country {dir_sql}"
        elif sort == "relevance" and fts_expr:
            order_sql = "bm25(papers_fts) ASC"
        elif fts_expr and sort is None:
            order_sql = "bm25(papers_fts) ASC"
        else:
            order_sql = f"p.publication_date {dir_sql}"

        offset = (page - 1) * page_size
        rows = self.db.query(
            f"SELECT p.* FROM papers p {join_sql} {where_sql} ORDER BY {order_sql} LIMIT ? OFFSET ?",
            [*params, page_size, offset],
        )
        items = [PaperRow(paper=_row_to_paper(r), relevance=None) for r in rows]
        return Page(items=items, total=total, page=page, page_size=page_size)

    def taxonomy(self) -> Taxonomy | None:
        raw = self._cached("taxonomy")
        return Taxonomy.model_validate(raw) if raw else None

    def stats(self) -> CorpusStats | None:
        raw = self._cached("stats")
        return CorpusStats.model_validate(raw) if raw else None

    def domains(self) -> list[Domain] | None:
        raw = self._cached("domains")
        return [Domain.model_validate(x) for x in raw] if raw is not None else None

    def topics(self) -> list[TopicSummary] | None:
        raw = self._cached("topics")
        return [TopicSummary.model_validate(x) for x in raw] if raw is not None else None

    def countries(self) -> list[CountrySummary] | None:
        raw = self._cached("countries")
        return [CountrySummary.model_validate(x) for x in raw] if raw is not None else None

    def missions(self) -> list[MissionSummary] | None:
        raw = self._cached("missions")
        return [MissionSummary.model_validate(x) for x in raw] if raw is not None else None

    def facets(self) -> Facets | None:
        raw = self._cached("facets")
        return Facets.model_validate(raw) if raw else None

    def topic_links(self, limit: int) -> list[TopicLink] | None:
        raw = self._cached("topic_links")
        return [TopicLink.model_validate(x) for x in raw[:limit]] if raw is not None else None

    def trends(self, recent_years: int) -> TrendReport | None:
        raw = self._cached(f"trends:{recent_years}")
        return TrendReport.model_validate(raw) if raw else None

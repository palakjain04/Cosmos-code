"""Build a self-contained SQLite / Turso-ready cosmos.db from a processed corpus.

Usage:
  python -m app.db.build --data ../data/processed --out ../data/processed/cosmos.db

Upload the built file directly to Turso's 5 GB free tier (bypasses monthly row-write caps):
  turso db create cosmos --from-file data/processed/cosmos.db
"""
from __future__ import annotations

import argparse
import json
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

from ..analytics import Analytics
from ..config import ROOT
from ..corpus import Corpus
from ..graph import KnowledgeGraph
from ..opportunities import OpportunityFinder
from ..search.embedders import LsaEmbedder
from ..search.engine import doc_text
from ..trends import Trends
from .schema import SCHEMA_STATEMENTS


def build_sqlite(
    corpus: Corpus,
    out_path: Path,
    *,
    vectors=None,
    vector_method: str = "lsa",
    precompute_opportunities: bool = True,
) -> Path:
    """Write papers, FTS5 index, facet lookup rows, and precomputed analytics into a SQLite DB."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_suffix(".db.tmp")
    tmp_path.unlink(missing_ok=True)

    conn = sqlite3.connect(tmp_path)
    try:
        conn.execute("PRAGMA journal_mode=OFF")
        conn.execute("PRAGMA synchronous=OFF")
        conn.execute("PRAGMA temp_store=MEMORY")
        for stmt in SCHEMA_STATEMENTS:
            conn.execute(stmt)

        paper_rows = []
        facet_rows = []
        fts_rows = []
        for p in corpus.papers:
            d = p.derived
            paper_rows.append((
                p.paper_id, p.title, p.abstract,
                json.dumps(p.authors, ensure_ascii=False),
                p.publication_date, p.publication_year,
                p.journal, p.conference, p.doi, p.source_url, p.open_access_url,
                p.country, json.dumps(p.organizations, ensure_ascii=False),
                p.citation_count, p.reference_count, p.research_type,
                1 if p.is_synthetic else 0,
                json.dumps(d.model_dump(), ensure_ascii=False),
            ))
            fts_rows.append((
                p.paper_id, p.title, p.abstract,
                " ".join(d.topics), " ".join(d.missions),
                " ".join(d.methods), " ".join(d.technologies), " ".join(d.keywords),
            ))
            for kind, vals in (
                ("topic", d.topics),
                ("mission", d.missions),
                ("organization", p.organizations),
                ("technology", d.technologies),
                ("method", d.methods),
            ):
                for v in dict.fromkeys(vals):
                    facet_rows.append((p.paper_id, kind, v))

        conn.executemany(
            """INSERT INTO papers (
                paper_id, title, abstract, authors_json, publication_date, publication_year,
                journal, conference, doi, source_url, open_access_url, country,
                organizations_json, citation_count, reference_count, research_type,
                is_synthetic, derived_json
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            paper_rows,
        )
        conn.executemany(
            "INSERT OR IGNORE INTO paper_facets (paper_id, kind, value) VALUES (?,?,?)",
            facet_rows,
        )
        conn.executemany(
            "INSERT INTO papers_fts (paper_id, title, abstract, topics, missions, methods, technologies, keywords) VALUES (?,?,?,?,?,?,?,?)",
            fts_rows,
        )

        # Precompute heavy analytics once offline so serverless endpoints do <20ms lookups.
        now = datetime.now(timezone.utc).isoformat(timespec="seconds")
        analytics = Analytics(corpus)
        trends = Trends(corpus)
        graph = KnowledgeGraph(corpus)

        cache_entries: list[tuple[str, str, str]] = [
            ("taxonomy", json.dumps({"domains": corpus.domains, "countries": corpus.countries}, ensure_ascii=False), now),
            ("manifest", json.dumps(corpus.manifest or {}, ensure_ascii=False), now),
            ("stats", analytics.stats().model_dump_json(), now),
            ("domains", json.dumps([d.model_dump() for d in analytics.domains()], ensure_ascii=False), now),
            ("topics", json.dumps([t.model_dump() for t in analytics.topics()], ensure_ascii=False), now),
            ("countries", json.dumps([c.model_dump() for c in analytics.countries()], ensure_ascii=False), now),
            ("missions", json.dumps([m.model_dump() for m in analytics.missions()], ensure_ascii=False), now),
            ("facets", analytics.facets().model_dump_json(), now),
            ("topic_links", json.dumps([x.model_dump() for x in analytics.topic_links(500)], ensure_ascii=False), now),
        ]
        for w in range(1, 7):
            if len(corpus.years) > w:
                cache_entries.append((f"trends:{w}", trends.report(w).model_dump_json(), now))

        root_g = graph.neighborhood("root", 4)
        if root_g is not None:
            cache_entries.append(("graph:root:4", root_g.model_dump_json(), now))

        if precompute_opportunities and len(corpus.papers) >= 20:
            if vectors is None:
                lsa = LsaEmbedder()
                vectors = lsa.fit([doc_text(p) for p in corpus.papers])
                vector_method = "lsa"
            finder = OpportunityFinder(corpus, vectors, vector_method)
            cache_entries.append((
                "opportunities_all",
                json.dumps({"method": vector_method, "items": [o.model_dump() for o in finder.all()]}, ensure_ascii=False),
                now,
            ))

        conn.executemany(
            "INSERT INTO precomputed_cache (cache_key, payload_json, updated_at) VALUES (?,?,?)",
            cache_entries,
        )
        conn.commit()
        conn.execute("VACUUM")
    finally:
        conn.close()

    tmp_path.replace(out_path)
    return out_path


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.db.build", description=__doc__)
    ap.add_argument("--data", type=Path, default=ROOT / "data" / "processed")
    ap.add_argument("--out", type=Path, default=None, help="output SQLite file (default: <data>/cosmos.db)")
    ap.add_argument("--skip-opportunities", action="store_true")
    a = ap.parse_args(argv)

    out = a.out or (a.data / "cosmos.db")
    corpus = Corpus.load(a.data)
    path = build_sqlite(corpus, out, precompute_opportunities=not a.skip_opportunities)
    print(f"Built {path} ({path.stat().st_size / 1e6:.2f} MB) for {len(corpus.papers):,} papers.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Tests for security fixes, 1930s-2026 cursor collection, and SQLite/Turso DatabaseStore."""
from datetime import date

from fastapi.testclient import TestClient

from app.collect.openalex import OpenAlexClient
from app.collect.quality import reject_reason
from app.corpus import Corpus
from app.db.build import build_sqlite
from app.db.client import DBClient
from app.db.store import DatabaseStore
from app.digest import render
from app.main import app
from app.rag.timeframe import parse


def test_negative_and_zero_limits_rejected():
    with TestClient(app) as client:
        for path in (
            "/graph/topics?limit=-1",
            "/graph/topics?limit=0",
            "/trends/emerging?limit=-1",
            "/papers/new?limit=-1",
            "/papers/recent?limit=-1",
            "/search?q=mars&limit=-1",
        ):
            r = client.get(path)
            assert r.status_code == 422, f"Expected 422 for {path}, got {r.status_code}"


def test_timeframe_overflow_and_short_acronyms():
    today = date(2026, 12, 20)
    tf_huge = parse("papers from last 99999999 days", today=today)
    assert tf_huge is not None
    assert tf_huge.start <= tf_huge.end

    tf_old = parse("space papers before 1900", today=today)
    assert tf_old is not None
    assert tf_old.start <= tf_old.end

    tf_ai = parse("recent AI papers", today=today)
    assert tf_ai is not None and tf_ai.topical is True

    tf_ml = parse("ML papers last week", today=today)
    assert tf_ml is not None and tf_ml.topical is True


def test_digest_blocks_javascript_urls():
    paper = {
        "paper_id": "W1",
        "title": "Test Paper",
        "publication_date": "2026-12-19",
        "country": "India",
        "doi": None,
        "source_url": "javascript:alert(1)",
        "derived": {"topics": ["Mars Exploration"]},
    }
    _, text, body = render([paper], {}, 14, site=None)
    assert "javascript:" not in text
    assert "javascript:" not in body


def test_pre_1980_quality_allows_empty_abstract():
    assert reject_reason("Rocket Propulsion in Vacuum", "") is None
    assert reject_reason("MPEC 2026-A01 : 2026 AB", "") == "not a research paper"


def test_openalex_cursor_pagination(tmp_path):
    pages = [
        {"results": [{"id": "https://openalex.org/W1"}, {"id": "https://openalex.org/W2"}], "meta": {"next_cursor": "c2"}},
        {"results": [{"id": "https://openalex.org/W3"}], "meta": {"next_cursor": None}},
    ]
    calls = []
    with OpenAlexClient(tmp_path) as oa:
        def fake_get(params):
            calls.append(params)
            return pages[len(calls) - 1]

        oa._get = fake_get  # type: ignore[method-assign]
        got = list(oa.iter_cursor("1912", years=(1930, 2026), require_abstract=False))

    assert [w["id"] for w in got] == ["https://openalex.org/W1", "https://openalex.org/W2", "https://openalex.org/W3"]
    assert calls[0]["cursor"] == "*"
    assert calls[1]["cursor"] == "c2"
    assert "has_abstract:true" not in calls[0]["filter"]
    assert "publication_year:1930-2026" in calls[0]["filter"]


def test_sqlite_build_and_store(tmp_path):
    from app.config import ROOT

    corpus = Corpus.load(ROOT / "data" / "mock")
    db_path = build_sqlite(corpus, tmp_path / "cosmos.db", precompute_opportunities=False)
    assert db_path.exists()

    store = DatabaseStore(DBClient(sqlite_path=db_path))
    assert store.count_papers() == len(corpus.papers)

    first = corpus.papers[0]
    fetched = store.get_paper(first.paper_id)
    assert fetched is not None and fetched.title == first.title

    page = store.query_papers(q=first.title.split()[0], page=1, page_size=10)
    assert page.total >= 1

    if first.derived.topics:
        topic_page = store.query_papers(topic=[first.derived.topics[0]], page=1, page_size=5)
        assert topic_page.total >= 1
        assert all(first.derived.topics[0] in r.paper.derived.topics for r in topic_page.items)

    stats = store.stats()
    assert stats is not None and stats.papers == len(corpus.papers)
    assert store.domains() is not None
    assert store.topics() is not None
    assert store.facets() is not None
    assert store.trends(3) is not None
    assert len(store.recent(5)) == 5

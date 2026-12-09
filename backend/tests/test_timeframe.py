from datetime import date

from app.collect.quality import reject_reason
from app.rag.timeframe import parse

TODAY = date(2026, 12, 9)


def test_relative_windows():
    t = parse("what new has been published last week ?", TODAY)
    assert (t.start, t.end) == ("2026-12-02", "2026-12-09") and not t.topical
    assert parse("papers from the past 3 months", TODAY).start == "2026-09-10"
    assert parse("anything this month", TODAY).start == "2026-12-01"
    assert parse("what happened last year", TODAY).label == "2025"


def test_years_and_topics():
    t = parse("Mars rover papers since 2024", TODAY)
    assert t.start == "2024-01-01" and t.topical and "Mars rover" in t.rest
    assert parse("in 2021 what about solar sails", TODAY).end == "2021-12-31"
    assert parse("between 2022 and 2019", TODAY).start == "2019-01-01"
    assert parse("how do hall thrusters work", TODAY) is None


def test_quality_rejects_logs_foreign_and_mismatched_abstracts():
    assert reject_reason("Week 8, Part 1 (2/18/18-2/21/19), Orbital A", "x" * 200) == "not a research paper"
    assert reject_reason("Lunar soil", "月壤是记录月球表面物质与空间环境相互作用的关键载体。" * 5) == "abstract not in English"
    assert reject_reason("Efficient Coding and Modulation for Satellite Links with Severe Delay Constraints",
                         "The Munich Aerospace research network publishes its first scientific space report.") \
        == "abstract doesn't match title"
    assert reject_reason("Hall thruster erosion", "We measure hall thruster channel erosion over 1000 hours.") is None


def test_digest_selects_new_recent_papers_matching_interests():
    from app.digest import render, select
    paper = lambda pid, d, topics, title="A study": {"paper_id": pid, "publication_date": d, "title": title, "abstract": "",
                                                      "derived": {"topics": topics}, "doi": None, "source_url": None}
    ps = [paper("new", "2026-12-05", ["Space Weather"]), paper("old", "2018-01-01", ["Space Weather"]),
          paper("unadded", "2026-12-06", ["Space Weather"]), paper("other", "2026-12-04", ["Exoplanets"], "Debris removal")]
    added = {"new", "old", "other"}
    assert [p["paper_id"] for p in select(ps, added, {}, 14, TODAY)] == ["new", "other"]
    assert [p["paper_id"] for p in select(ps, added, {"topics": ["Space Weather"]}, 14, TODAY)] == ["new"]
    assert [p["paper_id"] for p in select(ps, added, {"keywords": ["debris"]}, 14, TODAY)] == ["other"]
    subject, text, _ = render(select(ps, added, {}, 14, TODAY), {}, 14, "https://cosmos.example")
    assert "2 new papers" in subject and "https://cosmos.example/papers/new" in text

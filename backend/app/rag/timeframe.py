"""Understand time phrases in questions: "last week", "this month", "since 2024", "in 2025"...

parse() returns the date window the question asks about (inclusive ISO dates), a human label,
and the question with the time phrase and filler removed. When nothing topical is left
("what's new last week?"), the assistant lists the newest papers in the window instead of
running a topical search.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, timedelta

UNITS = {"day": 1, "week": 7, "month": 30, "year": 365}
NUMBERS = {"a": 1, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8,
           "nine": 9, "ten": 10, "twelve": 12, "few": 3, "couple of": 2}
_N = r"(\d+|" + "|".join(sorted(NUMBERS, key=len, reverse=True)) + r")"
# Words that make a question about "what's new" rather than about a subject.
FILLER = set("""what whats what's which is are was were has have been be new newest latest recent recently
    published publish released appeared came out come any there papers paper research articles article studies
    study work works the a an in on of about for me show list give tell find get please from during over past
    last this since after before between and to anything something happening happened corpus cosmos
    week weeks month months year years day days today yesterday""".split())


_MIN_DATE = date(1900, 1, 1)
_SHORT_TOPICAL = {"ai", "ml", "rl", "ir", "uv", "3d", "rf", "eo", "gn"}


@dataclass
class Timeframe:
    start: str   # ISO date, inclusive
    end: str     # ISO date, inclusive
    label: str   # e.g. "the last 7 days"
    rest: str    # the question without the time phrase

    @property
    def topical(self) -> bool:
        return any(
            w not in FILLER and (len(w) > 2 or w in _SHORT_TOPICAL)
            for w in re.findall(r"[a-z0-9'-]+", self.rest.lower())
        )


def _num(s: str) -> int:
    return int(s) if s.isdigit() else NUMBERS[s]


def _safe_subtract_days(base: date, days: int) -> date:
    """Subtract days from base without overflowing date.min, clamped at _MIN_DATE."""
    max_days = (base - _MIN_DATE).days
    clamped = max(0, min(days, max_days))
    return base - timedelta(days=clamped)


def parse(question: str, today: date | None = None) -> Timeframe | None:
    today = today or date.today()
    q = question.lower()
    iso = today.isoformat()

    def tf(start: date, end: date, label: str, span: tuple[int, int]) -> Timeframe:
        start = max(_MIN_DATE, start)
        end = max(start, end)
        rest = (question[:span[0]] + " " + question[span[1]:]).strip()
        return Timeframe(start.isoformat(), end.isoformat(), label, rest)

    if m := re.search(rf"\b(?:last|past|previous)\s+{_N}\s+(day|week|month|year)s?\b", q):
        n, unit = max(1, min(_num(m.group(1)), 500)), m.group(2)
        return tf(_safe_subtract_days(today, n * UNITS[unit]), today, f"the last {n} {unit}{'s' if n > 1 else ''}", m.span())
    if m := re.search(r"\b(?:last|past|previous)\s+(day|week|month)\b", q):
        unit = m.group(1)
        return tf(_safe_subtract_days(today, UNITS[unit]), today, f"the last {UNITS[unit]} days", m.span())
    if m := re.search(r"\b(?:this|current)\s+week\b", q):
        return tf(_safe_subtract_days(today, today.weekday()), today, "this week", m.span())
    if m := re.search(r"\b(?:this|current)\s+month\b", q):
        return tf(today.replace(day=1), today, f"{today:%B %Y}", m.span())
    if m := re.search(r"\b(?:this|current)\s+year\b", q):
        return tf(date(today.year, 1, 1), today, str(today.year), m.span())
    if m := re.search(r"\b(?:last|previous)\s+year\b", q):
        y = max(1900, today.year - 1)
        return tf(date(y, 1, 1), date(y, 12, 31), str(y), m.span())
    if m := re.search(r"\bpast\s+year\b", q):
        return tf(_safe_subtract_days(today, 365), today, "the last 12 months", m.span())
    if m := re.search(r"\b(?:today|yesterday)\b", q):
        return tf(_safe_subtract_days(today, 1), today, "the last day", m.span())
    if m := re.search(r"\bbetween\s+((?:19|20)\d\d)\s+and\s+((?:19|20)\d\d)\b", q):
        a, b = sorted((int(m.group(1)), int(m.group(2))))
        return tf(date(a, 1, 1), date(b, 12, 31), f"{a}–{b}", m.span())
    if m := re.search(r"\b(?:since|after|from)\s+((?:19|20)\d\d)\b", q):
        y = min(today.year, int(m.group(1)) + (1 if "after" in m.group(0) else 0))
        return tf(date(y, 1, 1), today, f"{y} onwards", m.span())
    if m := re.search(r"\b(?:before|until)\s+((?:19|20)\d\d)\b", q):
        y = max(1900, int(m.group(1)) - (1 if "before" in m.group(0) else 0))
        return tf(_MIN_DATE, date(y, 12, 31), f"up to {y}", m.span())
    if m := re.search(r"\b(?:in|during)\s+((?:19|20)\d\d)\b", q):
        y = int(m.group(1))
        return tf(date(y, 1, 1), date(y, 12, 31), str(y), m.span())
    if m := re.search(r"\b(?:recent(?:ly)?|latest|newest|what'?s new|whats new)\b", q):
        # "Recent" has no exact window; the last 12 months, newest first.
        return Timeframe(_safe_subtract_days(today, 365).isoformat(), iso, "the last 12 months", question)
    return None

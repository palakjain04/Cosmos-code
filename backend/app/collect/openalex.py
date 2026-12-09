"""Minimal OpenAlex client: filtered random samples of works, cached on disk.

OpenAlex (https://openalex.org) is a free, CC0-licensed catalogue of the world's research.
Facts this client relies on (help.openalex.org, checked 2026-11):
- no API key needed; keyless calls share a small daily budget per IP address. A free key
  (set OPENALEX_API_KEY yourself) raises it 10x. List/filter calls are cheap; text search
  costs 10x more, so we only use filters.
- per_page max 100; `sample` returns up to 10,000 random works, reproducible with `seed`,
  and can be paged with plain page numbers.
- abstracts are delivered as an inverted index (word -> positions) and must be rebuilt.
"""
import json
import os
import time
from pathlib import Path
from typing import Iterator

import httpx

API = "https://api.openalex.org/works"
FIELDS = ("id,doi,display_name,publication_year,publication_date,type,language,authorships,"
          "primary_location,best_oa_location,abstract_inverted_index,cited_by_count,"
          "referenced_works_count,keywords")
PER_PAGE = 100
PAUSE = 0.15  # stay well under the 10 requests/second keyless limit

# OpenAlex subfields that hold space research (primary topic of the work).
SUBFIELDS = {
    "1912": "Space and Planetary Science",
    "2202": "Aerospace Engineering",
}
# Subfields whose papers are space science by definition. Aerospace also covers aircraft,
# so its papers must pass the tagger's space-context check.
TRUSTED_SUBFIELDS = {"1912"}


def rebuild_abstract(inverted: dict | None) -> str:
    """{"Despite": [0], "growing": [1], ...} -> "Despite growing ..." """
    if not inverted:
        return ""
    positions = [(pos, word) for word, places in inverted.items() for pos in places]
    return " ".join(word for _, word in sorted(positions))


class OpenAlexClient:
    def __init__(self, cache_dir: Path, api_key: str | None = None, timeout: float = 60.0):
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.api_key = api_key if api_key is not None else os.getenv("OPENALEX_API_KEY")
        self.http = httpx.Client(timeout=timeout, headers={"User-Agent": "cosmos-research-collector/1.0"})
        self.calls = 0
        self.cost_usd = 0.0

    def _get(self, params: dict) -> dict:
        if self.api_key:
            params = {**params, "api_key": self.api_key}
        for attempt in range(5):
            r = self.http.get(API, params=params)
            if r.status_code == 200:
                self.calls += 1
                self.cost_usd += float(r.headers.get("X-RateLimit-Cost-USD", 0) or 0)
                time.sleep(PAUSE)
                return r.json()
            if r.status_code == 429 and "daily_budget" in r.text:
                raise RuntimeError("OpenAlex daily budget used up. Try again after midnight UTC, "
                                   "or set OPENALEX_API_KEY (free key from openalex.org) for a larger budget.")
            if r.status_code in (429, 500, 502, 503, 504):
                time.sleep(2 ** attempt)
                continue
            raise RuntimeError(f"OpenAlex returned HTTP {r.status_code}: {r.text[:300]}")
        raise RuntimeError("OpenAlex kept failing after 5 retries.")

    def sample(self, subfield: str, size: int, seed: int, years: tuple[int, int]) -> Iterator[dict]:
        """Yield up to `size` random works whose primary topic is in `subfield`.
        Pages are cached, so re-running costs nothing."""
        size = min(size, 10_000)
        filt = (f"primary_topic.subfield.id:{subfield},publication_year:{years[0]}-{years[1]},"
                "has_abstract:true,language:en,type:article|review|preprint")
        pages = -(-size // PER_PAGE)
        for page in range(1, pages + 1):
            cache = self.cache_dir / f"sf{subfield}-y{years[0]}-{years[1]}-n{size}-seed{seed}-p{page}.json"
            if cache.exists():
                data = json.loads(cache.read_text(encoding="utf-8"))
            else:
                data = self._get({"filter": filt, "sample": size, "seed": seed,
                                  "per_page": PER_PAGE, "page": page, "select": FIELDS})
                cache.write_text(json.dumps(data), encoding="utf-8")
            results = data.get("results", [])
            yield from results
            if len(results) < PER_PAGE:
                break

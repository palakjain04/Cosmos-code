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
# Optional wider subfield when full astronomy coverage is requested (--include-astronomy).
ASTRONOMY_SUBFIELD = ("3103", "Astronomy and Astrophysics")
# Subfields whose papers are space science by definition. Aerospace also covers aircraft,
# so its papers must pass the tagger's space-context check.
TRUSTED_SUBFIELDS = {"1912", "3103"}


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

    def close(self) -> None:
        self.http.close()

    def __enter__(self) -> "OpenAlexClient":
        return self

    def __exit__(self, *exc) -> None:
        self.close()

    def _get(self, params: dict) -> dict:
        if self.api_key:
            params = {**params, "api_key": self.api_key}
        last_err: Exception | None = None
        for attempt in range(5):
            try:
                r = self.http.get(API, params=params)
            except (httpx.TimeoutException, httpx.RequestError) as e:
                last_err = e
                time.sleep(2 ** attempt)
                continue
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
        raise RuntimeError(f"OpenAlex kept failing after 5 retries ({last_err or 'server error'}).")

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

    def iter_cursor(
        self,
        subfield: str,
        years: tuple[int, int] = (1930, 2026),
        from_publication_date: str | None = None,
        require_abstract: bool = True,
        max_works: int | None = None,
    ) -> Iterator[dict]:
        """Yield all matching works via OpenAlex cursor pagination (no 10k sample cap).

        Pages are cached by page index under a filter-specific prefix so interrupted
        historical backfills (e.g. 1930-2026 across daily $1 free quotas) can resume cleanly.
        """
        parts = [f"primary_topic.subfield.id:{subfield}", f"publication_year:{years[0]}-{years[1]}"]
        if from_publication_date:
            parts.append(f"from_publication_date:{from_publication_date}")
        if require_abstract:
            parts.append("has_abstract:true")
        parts.extend(["language:en", "type:article|review|preprint"])
        filt = ",".join(parts)

        tag = f"cur-sf{subfield}-y{years[0]}-{years[1]}-abs{int(require_abstract)}"
        if from_publication_date:
            tag += f"-since{from_publication_date}"
        cursor: str | None = "*"
        yielded = 0
        page = 1
        while cursor:
            cache = self.cache_dir / f"{tag}-p{page}.json"
            if cache.exists():
                data = json.loads(cache.read_text(encoding="utf-8"))
            else:
                data = self._get({
                    "filter": filt,
                    "per_page": PER_PAGE,
                    "cursor": cursor,
                    "select": FIELDS,
                })
                cache.write_text(json.dumps(data), encoding="utf-8")
            results = data.get("results", [])
            if not results:
                break
            for work in results:
                yield work
                yielded += 1
                if max_works is not None and yielded >= max_works:
                    return
            next_cursor = (data.get("meta") or {}).get("next_cursor")
            if not next_cursor or next_cursor == cursor:
                break
            cursor = next_cursor
            page += 1

"""Collect real space-research papers from OpenAlex into an importer-ready JSONL export.

  python -m app.collect                                   # 10,000 random works per subfield
  python -m app.collect --per-subfield 2000 --seed 11     # smaller / different sample
  python -m app.collect --dry-run                         # 1 page per subfield, prints stats only

Then import it (the collector also writes the taxonomy it tagged with):
  python -m app.ingest ../data/raw/openalex_export.jsonl --taxonomy ../data/raw/openalex_taxonomy.json
and run the API with DATA_MODE=production.

Downloaded pages are cached in data/raw/openalex/, so re-running is free. Delete that folder
(or change --seed) to draw a new sample. `--fresh` re-downloads into a dated cache folder:
the weekly update uses it so newly published papers enter the sample.
"""
import argparse
import json
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path

from ..config import ROOT
from .convert import work_to_row
from .lexicon import EXTRA_TOPICS
from .openalex import SUBFIELDS, TRUSTED_SUBFIELDS, OpenAlexClient, rebuild_abstract
from .tagger import tag

NOT_RESEARCH = re.compile(r"^MPEC \d{4}")  # Minor Planet Electronic Circulars: notices, not papers
DEFAULT_TAXONOMY = ROOT / "data" / "mock" / "taxonomy.json"


def extended_taxonomy() -> dict:
    """The default COSMOS taxonomy plus the topics the real-data lexicon adds (EXTRA_TOPICS)."""
    tax = json.loads(DEFAULT_TAXONOMY.read_text(encoding="utf-8"))
    for topic, domain_id in EXTRA_TOPICS.items():
        domain = next(d for d in tax["domains"] if d["id"] == domain_id)
        if topic not in domain["topics"]:
            domain["topics"].append(topic)
    tax["_note"] = "COSMOS taxonomy extended for the OpenAlex corpus. Countries are rebuilt by the importer."
    return tax


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.collect", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--per-subfield", type=int, default=10_000, help="random works per subfield (max 10,000)")
    ap.add_argument("--seed", type=int, default=7, help="sampling seed (same seed = same sample)")
    ap.add_argument("--years", default="2015-2026", help="publication years, e.g. 2015-2026")
    ap.add_argument("--out", type=Path, default=ROOT / "data" / "raw" / "openalex_export.jsonl")
    ap.add_argument("--cache", type=Path, default=ROOT / "data" / "raw" / "openalex")
    ap.add_argument("--dry-run", action="store_true", help="fetch one page per subfield and print stats only")
    ap.add_argument("--fresh", action="store_true",
                    help="ignore earlier downloads and re-sample today's OpenAlex (used by the weekly update)")
    a = ap.parse_args(argv)
    if a.fresh:
        a.cache = a.cache / date.today().isoformat()

    y0, y1 = (int(x) for x in a.years.split("-"))
    size = 100 if a.dry_run else a.per_subfield
    client = OpenAlexClient(a.cache)
    seen, rows = set(), []
    stats: Counter = Counter()
    topic_counts: Counter = Counter()

    for subfield, name in SUBFIELDS.items():
        print(f"Sampling {size:,} works from '{name}' ({y0}-{y1})...", file=sys.stderr)
        for work in client.sample(subfield, size, a.seed, (y0, y1)):
            stats["fetched"] += 1
            wid = work.get("id")
            if wid in seen:
                stats["duplicate"] += 1
                continue
            seen.add(wid)
            title = work.get("display_name") or ""
            abstract = rebuild_abstract(work.get("abstract_inverted_index"))
            if not title or len(abstract) < 100:
                stats["no usable abstract"] += 1
                continue
            if NOT_RESEARCH.match(title):
                stats["not a research paper"] += 1
                continue
            tags = tag(title, abstract, trusted=subfield in TRUSTED_SUBFIELDS)
            if not tags.is_space:
                stats["not space research"] += 1
                continue
            if not tags.topics:
                stats["no COSMOS topic"] += 1
                continue
            rows.append(work_to_row(work, tags))
            topic_counts.update(tags.topics)
            stats["kept"] += 1

    report = {
        "requests": client.calls,
        "cost_usd": round(client.cost_usd, 4),
        **dict(stats),
        "with_country": sum(1 for r in rows if r["country"]),
        "with_mission": sum(1 for r in rows if r["missions"]),
        "topics": dict(topic_counts.most_common()),
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))
    if a.dry_run:
        print("\nDry run: nothing written.", file=sys.stderr)
        return 0

    a.out.parent.mkdir(parents=True, exist_ok=True)
    with a.out.open("w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    tax_path = a.out.with_name("openalex_taxonomy.json")
    tax_path.write_text(json.dumps(extended_taxonomy(), indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nWrote {len(rows):,} papers to {a.out}"
          f"\nWrote the taxonomy to {tax_path}"
          f"\nNext: python -m app.ingest {a.out} --taxonomy {tax_path}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

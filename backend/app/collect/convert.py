"""Turn one OpenAlex work into one row for the importer (python -m app.ingest).

Original metadata comes straight from OpenAlex. Country = the first author's first institution
country code (affiliation metadata, never guessed from text). NLP fields come from our tagger,
plus OpenAlex's own keywords.
"""
from .openalex import rebuild_abstract
from .tagger import Tags

MAX_AUTHORS = 25
MAX_ORGS = 10


def _country(authorships: list[dict]) -> str | None:
    ordered = sorted(authorships, key=lambda a: a.get("author_position") != "first")
    for a in ordered:
        for inst in a.get("institutions") or []:
            if inst.get("country_code"):
                return inst["country_code"]
        if a.get("countries"):
            return a["countries"][0]
    return None


def _research_type(work: dict, source_type: str | None) -> str:
    t = work.get("type")
    if t == "review":
        return "review"
    if t == "preprint" or source_type == "repository":
        return "preprint"
    return "conference-paper" if source_type == "conference" else "journal-article"


def work_to_row(work: dict, tags: Tags) -> dict:
    authorships = work.get("authorships") or []
    loc = work.get("primary_location") or {}
    source = loc.get("source") or {}
    source_type = source.get("type")
    oa = work.get("best_oa_location") or {}
    orgs: list[str] = []
    for a in authorships:
        for inst in a.get("institutions") or []:
            name = inst.get("display_name")
            if name and name not in orgs:
                orgs.append(name)
    venue = source.get("display_name")
    return {
        "paper_id": work["id"].rsplit("/", 1)[-1],            # e.g. W2741809807
        "title": work.get("display_name") or "",
        "abstract": rebuild_abstract(work.get("abstract_inverted_index")),
        "authors": [a["author"]["display_name"] for a in authorships[:MAX_AUTHORS] if a.get("author", {}).get("display_name")],
        "publication_date": work.get("publication_date"),
        "publication_year": work.get("publication_year"),
        "journal": venue if source_type != "conference" else None,
        "conference": venue if source_type == "conference" else None,
        "doi": work.get("doi"),
        "source_url": work["id"],                              # the OpenAlex record
        "open_access_url": oa.get("pdf_url") or oa.get("landing_page_url"),
        "country": _country(authorships),
        "organizations": orgs[:MAX_ORGS],
        "citation_count": work.get("cited_by_count"),
        "reference_count": work.get("referenced_works_count"),
        "research_type": _research_type(work, source_type),
        "topics": tags.topics,
        "methods": tags.methods,
        "technologies": tags.technologies,
        "missions": tags.missions,
        "entities": tags.missions + tags.technologies,
        "keywords": [k["display_name"].lower() for k in work.get("keywords") or [] if k.get("display_name")],
    }

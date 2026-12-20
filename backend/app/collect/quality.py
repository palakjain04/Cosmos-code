"""Quality checks that keep non-papers and broken records out of the corpus.

Each check returns a short reason (shown in the collector's report) or None when the record is fine.
They are deliberately conservative: a real paper should almost never be rejected.
"""
import re

# Notices, logs and file deposits that OpenAlex lists as articles.
NOT_RESEARCH = [
    re.compile(r"^MPEC \d{4}"),                      # Minor Planet Electronic Circulars
    re.compile(r"^Week \d+\b.*\(\d+/\d+/\d+"),       # "Week 8, Part 1 (2/18/18-2/21/19), Orbital A" observation logs
    re.compile(r"^(MOESM\d+|Additional file \d+) of ", re.IGNORECASE),  # supplementary-material records
]
_LATIN = re.compile(r"[A-Za-z]")
_LETTER = re.compile(r"[^\W\d_]")
_STOP = set("with from that this into using based their between over under study analysis toward towards "
            "through about case approach method methods results first some three model models data".split())


def _stems(text: str) -> set[str]:
    return {w[:5] for w in re.findall(r"[a-z]{4,}", text.lower()) if w not in _STOP}


def not_research(title: str) -> bool:
    return any(p.search(title) for p in NOT_RESEARCH)


def non_english_abstract(abstract: str) -> bool:
    """OpenAlex's language tag follows the title; some abstracts are in Chinese, Russian, Korean..."""
    letters = _LETTER.findall(abstract)
    return bool(letters) and sum(1 for c in letters if _LATIN.match(c)) / len(letters) < 0.7


def abstract_mismatch(title: str, abstract: str) -> bool:
    """A descriptive title (5+ content words) sharing no word stem with its abstract: usually an
    abstract attached to the wrong record, a dataset README, or a news teaser."""
    t = _stems(title)
    return len(t) >= 5 and not (t & _stems(abstract))


def reject_reason(title: str, abstract: str) -> str | None:
    if not_research(title):
        return "not a research paper"
    if abstract:
        if non_english_abstract(abstract):
            return "abstract not in English"
        if abstract_mismatch(title, abstract):
            return "abstract doesn't match title"
    return None

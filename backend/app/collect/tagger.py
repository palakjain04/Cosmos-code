"""Rule-based NLP tagger: assigns COSMOS topics, methods, technologies and missions to real papers.

Why rules? They are transparent (every tag can be traced to the words that triggered it), need no
training data, and run offline. Their output is stored in `derived`, separate from the publisher's
metadata, and the import report shows how many papers each rule tagged.

Scoring: for each pattern, a match in the title counts 2, and matches in the abstract count 1 each
(at most 2), so one passing mention isn't enough but a repeated idea is.
A topic needs a score of at least MIN_TOPIC_SCORE; at most MAX_TOPICS are kept, strongest first.
Papers with no space context, or no confident topic, are left out of the corpus.
"""
import re
from dataclasses import dataclass, field

from .lexicon import CASE_SENSITIVE, METHODS, MISSIONS, SPACE_CONTEXT, TECHNOLOGIES, TOPICS

MIN_TOPIC_SCORE = 2
MAX_TOPICS = 3
MIN_CONTEXT_HITS = 2  # different space-context signals needed outside trusted subfields...
STRONG_TOPIC_SCORE = 3  # ...unless one signal plus a strong score on an inherently space topic
# Topics that only exist in space research. Generic ones (navigation, machine learning, robotics,
# remote sensing...) are left out: GPS-for-cars or drone papers score highly on those too.
SPACE_SPECIFIC_TOPICS = {
    "Rocket Propulsion", "Electric Propulsion", "Advanced Propulsion Concepts", "Orbital Mechanics", "Space Debris",
    "Satellite Communication", "Deep-Space Communication", "Lunar Exploration", "Mars Exploration",
    "Asteroid Exploration", "Deep-Space Missions", "Space Weather", "Solar Physics", "Planetary Science",
    "Planetary Atmospheres", "Exoplanets", "Astrobiology", "Life Detection", "Space Medicine",
    "Life-Support Systems", "In-Space Manufacturing", "Spacecraft Systems Engineering",
}


def _compile(patterns: list[str]) -> list[re.Pattern]:
    return [re.compile(p) if p in CASE_SENSITIVE else re.compile(p, re.IGNORECASE) for p in patterns]


_CONTEXT = _compile(SPACE_CONTEXT)
_TOPICS = {name: _compile(ps) for name, ps in TOPICS.items()}
_METHODS = {name: _compile(ps) for name, ps in METHODS.items()}
_TECH = {name: _compile(ps) for name, ps in TECHNOLOGIES.items()}
_MISSIONS = {name: _compile(ps) for name, ps in MISSIONS.items()}


@dataclass
class Tags:
    is_space: bool
    topics: list[str] = field(default_factory=list)
    topic_scores: dict[str, int] = field(default_factory=dict)
    methods: list[str] = field(default_factory=list)
    technologies: list[str] = field(default_factory=list)
    missions: list[str] = field(default_factory=list)


def _score(patterns: list[re.Pattern], title: str, abstract: str) -> int:
    return sum((2 if p.search(title) else 0) + min(2, sum(1 for _ in p.finditer(abstract))) for p in patterns)


def _present(table: dict[str, list[re.Pattern]], text: str) -> list[str]:
    return [name for name, ps in table.items() if any(p.search(text) for p in ps)]


def tag(title: str, abstract: str, trusted: bool = False) -> Tags:
    """`trusted=True` means the source already classifies the paper as space science (OpenAlex's
    "Space and Planetary Science" subfield): the space-context check is skipped, and if no topic
    is confident, its single best topic is kept."""
    text = f"{title}\n{abstract}"
    scores = {name: s for name, ps in _TOPICS.items() if (s := _score(ps, title, abstract)) > 0}
    if not trusted:
        hits = sum(1 for p in _CONTEXT if p.search(text))
        strong_space_topic = any(scores.get(t, 0) >= STRONG_TOPIC_SCORE for t in SPACE_SPECIFIC_TOPICS)
        if not (hits >= MIN_CONTEXT_HITS or (hits >= 1 and strong_space_topic)):
            return Tags(is_space=False)
    ranked = sorted(scores.items(), key=lambda x: (-x[1], x[0]))
    topics = [name for name, s in ranked if s >= MIN_TOPIC_SCORE][:MAX_TOPICS]
    if not topics and trusted and ranked:
        topics = [ranked[0][0]]
    return Tags(
        is_space=True,
        topics=topics,
        topic_scores=scores,
        methods=_present(_METHODS, text),
        technologies=_present(_TECH, text),
        missions=_present(_MISSIONS, text),
    )

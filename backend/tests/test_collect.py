"""Offline tests for the OpenAlex collector, tagger and converter (no network)."""
from app.collect.convert import work_to_row
from app.collect.openalex import rebuild_abstract
from app.collect.tagger import tag
from app.ingest.countries import normalize_country

# A trimmed OpenAlex work in the shape the API returns.
WORK = {
    "id": "https://openalex.org/W123",
    "doi": "https://doi.org/10.1/abc",
    "display_name": "Autonomous optical navigation for asteroid proximity operations",
    "publication_year": 2023,
    "publication_date": "2023-04-02",
    "type": "article",
    "abstract_inverted_index": {
        "We": [0], "present": [1], "autonomous": [2, 12], "navigation": [3, 13], "for": [4],
        "a": [5], "spacecraft": [6], "near": [7], "an": [8], "asteroid,": [9], "using": [10],
        "onboard": [11], "with": [14], "a": [5, 15], "Kalman": [16], "filter": [17], "and": [18],
        "star": [19], "trackers.": [20],
    },
    "authorships": [
        {"author_position": "middle", "author": {"display_name": "B"}, "institutions": [{"display_name": "ESA", "country_code": "NL"}]},
        {"author_position": "first", "author": {"display_name": "A"}, "institutions": [{"display_name": "JAXA", "country_code": "JP"}]},
    ],
    "primary_location": {"source": {"display_name": "Acta Astronautica", "type": "journal"}},
    "best_oa_location": {"pdf_url": "https://example.org/paper.pdf"},
    "cited_by_count": 12,
    "referenced_works_count": 40,
    "keywords": [{"display_name": "Optical Navigation"}],
}


def test_abstract_is_rebuilt_in_word_order():
    assert rebuild_abstract({"hello": [0], "world": [2], "big": [1]}) == "hello big world"
    assert rebuild_abstract(None) == ""


def test_tagger_finds_topics_methods_and_technologies():
    t = tag(WORK["display_name"], rebuild_abstract(WORK["abstract_inverted_index"]))
    assert t.is_space
    assert "Autonomous Spacecraft" in t.topics and "Spacecraft Navigation" in t.topics
    assert "Kalman Filtering" in t.methods and "Star Trackers" in t.technologies


def test_tagger_rejects_non_space_text():
    assert not tag("Aircraft wing flutter", "We study flutter of transport aircraft wings in wind tunnels.").is_space


def test_one_space_word_is_not_enough_outside_trusted_subfields():
    # A drone paper that mentions satellite positioning once must not count as space research...
    drone = ("Autonomous landing of a flying-wing MAV on a boat",
             "Satellite positioning and vision guide the drone to land autonomously on a moving boat.")
    assert not tag(*drone).is_space
    # ...but one space word plus a strong, inherently space topic does.
    halo = ("Stationkeeping strategy for quasi-halo orbits",
            "Halo orbits near libration points need stationkeeping; we use orbit dynamics of the three-body problem.")
    assert tag(*halo).is_space and "Orbital Mechanics" in tag(*halo).topics


def test_trusted_space_papers_skip_the_context_check():
    text = ("Chromite in pallasite meteorites", "Chromite grains in pallasite meteorites trace planetesimal differentiation.")
    assert tag(*text, trusted=True).topics == ["Planetary Science"]
    weak = tag("Bow shock oscillations", "Downstream oscillations at the bow shock are observed.", trusted=True)
    assert weak.topics == ["Space Weather"], "trusted papers keep their single best topic"


def test_extended_taxonomy_adds_new_topics_to_their_domains():
    from app.collect.__main__ import extended_taxonomy
    domains = {d["id"]: d["topics"] for d in extended_taxonomy()["domains"]}
    assert "Planetary Science" in domains["missions"] and "Space Debris" in domains["environment"]


def test_ambiguous_mission_names_need_context():
    assert "Dawn" not in tag("Spacecraft at dawn", "The satellite rose at dawn over the orbit.").missions
    assert "Dawn" in tag("Results of the Dawn mission", "The Dawn spacecraft orbited Vesta.", trusted=True).missions
    assert "International Space Station" not in tag("Satellite issues", "The satellite has issues in orbit.").missions


def test_converter_uses_first_author_country_and_keeps_metadata():
    row = work_to_row(WORK, tag(WORK["display_name"], rebuild_abstract(WORK["abstract_inverted_index"])))
    assert row["paper_id"] == "W123" and row["country"] == "JP"      # first author, not list order
    assert row["organizations"] == ["ESA", "JAXA"]
    assert row["journal"] == "Acta Astronautica" and row["research_type"] == "journal-article"
    assert row["open_access_url"] == "https://example.org/paper.pdf"
    assert row["keywords"] == ["optical navigation"]


def test_importer_understands_iso_country_codes():
    assert normalize_country("JP") == ("Japan", "JP")
    assert normalize_country("us") == ("United States", "US")
    assert normalize_country("Germany") == ("Germany", "DE")

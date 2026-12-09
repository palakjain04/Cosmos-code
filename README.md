# COSMOS: Space Research Intelligence Platform

Stages 1–10 done, and stage 11 is ready to run: the import tooling exists, but the real corpus hasn't been supplied yet.
- design system, app shell and Explore page
- Research Explorer table (`/papers`)
- Topic, Country and Mission pages
- FastAPI backend with hybrid semantic search
- Paper pages with a connected-knowledge map and three kinds of recommendations
- Research Map: an interactive knowledge graph with progressive expansion (`/map`)
- Trends: research evolution and emerging-topic signals (`/trends`)
- Research Opportunities: corpus-derived signals for topic intersections (`/opportunities`)
- Research Assistant: grounded Q&A with citations (`/assistant`, plus "Ask about this paper")

## Learn to build it

A step-by-step course that rebuilds COSMOS from zero lives in [`learning-guide/`](learning-guide/00_START_HERE.md): 22 lessons, from setting up your computer to semantic search, recommendations, the knowledge graph, trends, research opportunities and the grounded assistant, and finally deploying it (including a click-by-click Vercel lesson).

To learn the NLP ideas hands-on, open the companion notebook [`learning-guide/notebooks/NLP_BASICS.ipynb`](learning-guide/notebooks/NLP_BASICS.ipynb).

## Run

**Frontend only (in-browser demo data):**

```
cd frontend
npm install
npm run dev          # http://localhost:5173
```

**Full stack (FastAPI backend):**

```
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --port 8010
```

```
cd frontend
npm run dev:api      # http://localhost:5174, talks to the API on :8010
```

Backend tests: `cd backend && .venv\Scripts\python -m pytest -q`

## Data

A **"Demo data"** badge shows in the header whenever the corpus being served contains synthetic records.

The frontend has two adapters behind one contract (`src/services/dataSource.ts`):
- **mock**: `mockAdapter.ts`, the in-browser synthetic corpus.
- **production**: `httpAdapter.ts`, which calls the API.

Pick one with `VITE_DATA_MODE` in `frontend/.env` (or use `npm run dev:api`). UI components never import an adapter directly.

The backend has two data modes, set with `DATA_MODE`:
- **mock**: serves `data/mock/` (default).
- **production**: serves `data/processed/`.

Both read the same two files:
- `papers.json`: a list of papers in the schema in `backend/app/schemas.py`, mirrored in `frontend/src/types`.
- `taxonomy.json`: `{ domains: [{id, name, topics[]}], countries: [{id, name, flag}] }`.

About the demo data:
- `data/mock/` is generated from the frontend generator with `npm run export:mock`, so both sides serve identical records.
- Every record is titled `[Demo record N]`, flagged `is_synthetic`, and has no DOI.
- These are not real papers and not real statistics.

## Search (backend)

`backend/app/search/` runs hybrid retrieval with transparent reranking:

1. **Interpret**: map the query to taxonomy topics by embedding similarity plus term overlap.
2. **Retrieve**: take the union of dense top-k (embeddings) and sparse top-k (TF-IDF with a light stemmer).
3. **Rerank**: `overall = 0.5·semantic + 0.2·keyword + 0.2·topic + 0.1·entity`. Each part is returned to the UI.

Embedders (`EMBEDDER=auto|lsa|sentence-transformers`):
- **neural**: sentence-transformers (`pip install -r requirements-ml.txt`, which pulls in PyTorch). With `auto`, it's used when installed.
- **lsa**: TF-IDF plus truncated SVD. It has no heavy dependencies and is the fallback.

The vector index uses FAISS when it's installed and NumPy otherwise.

Note: the demo abstracts are templated, so search quality on demo data says little about quality on the real corpus.

## Recommendations

`backend/app/recommend.py` (ported to `frontend/src/services/mockRecommend.ts` for demo mode) returns three disjoint groups:

- **Very similar**: shares at least half of the paper's topics, ranked mostly by semantic similarity.
- **Related**: shares a topic or entity but uses a different research method.
- **Adjacent**: no shared topic, but in a topic that often co-occurs with this paper's topics.

Each recommendation reports its semantic, topic, entity and time signals, plus plain-language reasons.

The "In brief" summary on paper pages is extractive (the first sentences of the abstract), so it can't add claims the paper doesn't make.

## Knowledge graph

`backend/app/graph.py` (ported to `frontend/src/services/mockGraph.ts`) links any two entities by the number of papers they share. Entities are domains, topics, countries, missions, technologies, methods and organizations.

`GET /graph/entity/{id}` returns one entity's neighbourhood. IDs look like `topic:computer-vision`, or `root` for the starting view. To avoid an unreadable hairball:

- each kind is capped at its 4 strongest neighbours;
- a domain expands into exactly its own topics;
- the map holds at most 90 nodes.

The Research Map page (`/map`) expands nodes one click at a time. Its side panel has an accessible list of connections, and `?focus=` deep links open the map at a given entity.

## Trends

`backend/app/trends.py` (ported to `frontend/src/services/mockTrends.ts`) splits the years into a recent window (default 3 years) and a baseline.

Topic growth is measured relative to the whole corpus, so only a rising *share* of papers counts as a signal:
- **growth ×** = (topic recent rate ÷ baseline rate) ÷ (corpus recent rate ÷ baseline rate).
- **z** = (recent − expected) ÷ √expected, where "expected" comes from the topic's baseline share (a Poisson approximation).
- **slope** = least-squares papers per year across all years.

Status bands:
- **emerging**: ≥1.5×, z ≥ 2 and at least 5 recent papers
- **growing**: ≥1.15× and z ≥ 1
- **declining**: ≤0.75× and z ≤ −1.5
- **stable**: everything else

The home page's emerging cards use the same method. Entity pages measure growth relative to that entity's own papers.

The page explains this method and its limits: testing many topics at once can produce a few signals by chance, and the last year may be incomplete.

## Research Opportunities

`backend/app/opportunities.py` (ported to `frontend/src/services/mockOpportunities.ts`) scores every pair of topics that each have at least 20 papers. There are four components:

- **closeness**: cosine similarity of the two topics' embedding centroids, computed from papers *outside* their overlap.
- **gap**: how far the overlap falls below what's typical for pairs this close. A regression across all pairs fits `log((overlap+½)/independence)` against closeness; the gap measures the shortfall in residual standard deviations.
- **momentum**: recent growth of the overlap relative to the corpus. It's zero below 3 papers and gets full weight from 8.
- **foundation**: how large the smaller parent topic is.

`score = 0.4·closeness + 0.35·gap + 0.15·momentum + 0.1·foundation`

Two lenses:
- **Under-explored**: the overlap is below typical for its closeness. Pairs with fewer than 3 papers are marked "thin evidence".
- **Growing**: at least 3 papers, rising or newly appearing, and still small.

Every card and the page itself state: *"This is a corpus-derived discovery signal, not a validated research gap."*

## Research Assistant

`POST /ask {question, paper_id?, top_k?}` runs `backend/app/rag/`:

1. **Interpret**: map the question to taxonomy topics.
2. **Retrieve**: hybrid search with reranking.
3. **Gate**: if the best source scores below 35, answer *"The corpus does not contain enough evidence to answer this."*
4. **Generate**: the answer may use only the numbered sources and must cite them as `[n]`.
5. **Verify**: citations to sources that don't exist are removed and reported. An answer left with no valid citation is downgraded to "insufficient evidence". The response reports how many sentences carry a citation.

Answer generators are pluggable (`backend/app/rag/providers.py`, set with `LLM_PROVIDER`):

| Provider | What it does | Setup |
|---|---|---|
| `extractive` (default) | Quotes the best-matching sentences from the retrieved abstracts. No LLM, no cost, can't invent claims. | none |
| `anthropic` | Claude writes the answer from the sources, under strict grounding rules. | `pip install -r requirements-llm.txt`, credentials (`ANTHROPIC_API_KEY` or `ant auth login`), optional `LLM_MODEL` (default `claude-opus-5-5`) |

The Anthropic provider turns on the API's server-side refusal fallback: if the request is declined, the API retries on a fallback model it chooses (beta `server-side-fallback-2026-07-01`, `fallbacks="default"`). If the final answer is still a refusal, the assistant reports insufficient evidence.

To add another provider, implement `generate(question, passages) -> str`. The demo frontend (`mockAssistant.ts`) uses the extractive provider in the browser.

## Real papers from OpenAlex

COSMOS can load real research from **[OpenAlex](https://openalex.org)**, a free catalogue of the world's research. Its data is public domain (CC0), and it records each author's institution and country.

The website never calls OpenAlex. A separate collector downloads a fixed sample once, the importer cleans it, and COSMOS serves that corpus. That matches the spec's "no daily ingestion" rule.

**Refresh the corpus** (from `backend/`, about 5–10 minutes):

```
.venv\Scripts\python -m app.collect --dry-run       # 200 papers, prints the report, writes nothing
.venv\Scripts\python -m app.collect                 # 2 x 10,000 random papers
.venv\Scripts\python -m app.ingest ..\data\raw\openalex_export.jsonl --taxonomy ..\data\raw\openalex_taxonomy.json
```

Then start the API with `DATA_MODE=production` and the website with `npm run dev:api`.

**What the collector does** (`backend/app/collect/`):

1. **Sample.** It takes up to 10,000 *random* works from each of two OpenAlex subfields, Space and Planetary Science and Aerospace Engineering. The filters are 2015–2026, English, has an abstract, and type article, review or preprint. Random sampling keeps each year's share realistic, which the Trends page depends on.
2. **Clean.** It rebuilds each abstract (OpenAlex stores abstracts as word → position lists), and skips Minor Planet Electronic Circulars (notices, not papers).
3. **Keep space research only.** Aerospace also covers aircraft and drones, so an aerospace paper needs two different space signals ("spacecraft", "orbit", "lunar"…), or one signal plus a strong inherently-space topic. Space and Planetary Science papers are trusted as space research.
4. **Tag** with a rule-based tagger (`tagger.py`, `lexicon.py`). It assigns up to 3 COSMOS topics (a pattern in the title counts 2, each abstract mention 1, and at least 2 is needed), plus methods, technologies and real mission names. Ambiguous names need context: "Dawn mission", not "dawn".
5. **Convert.** Country is the first author's institution country, from OpenAlex's affiliation data, never guessed. Organizations, DOI, venue, citation counts and the open-access link come from OpenAlex; OpenAlex's own keywords are kept too.

The real data needed three topics beyond the original taxonomy: **Planetary Science**, **Orbital Mechanics** and **Space Debris** (see `EXTRA_TOPICS` in `lexicon.py`). The collector writes the extended taxonomy next to the export.

**The corpus collected on 2026-11-29:**

| | |
|---|---|
| Downloaded | 20,000 works (200 requests, $0.02 of OpenAlex's free keyless budget) |
| Kept as space research | 10,219; 10,182 after the importer removed 37 duplicates |
| Countries / organizations / missions | 100 / 3,241 / 46 |
| Papers with an affiliation country | 83% (the rest stay empty) |
| Papers with a tagged method / technology / mission | 13% / 10% / 22% |

**Limits to know**
- The tagger is rule-based. Every tag can be traced to the words that triggered it, but it misses papers that use other wording, and a few non-space papers still slip through. In testing, an aviation-navigation paper was retrieved (though not cited) for a spacecraft-navigation question.
- Topic counts reflect the sample. For example, Space Weather is large and Onboard AI is small.
- The latest year (2026) is incomplete.
- No API key is needed. Keyless use shares $0.10 a day of budget per IP address. If you hit the limit, create a free key at openalex.org (it raises the budget tenfold) and set `OPENALEX_API_KEY` before running the collector.
- Downloaded pages are cached in `data/raw/openalex/` (ignored by git), so re-running with the same `--seed` is free. Use a new `--seed` for a new sample.

### Weekly automatic update

`.github/workflows/weekly-update.yml` runs every Sunday at 03:00 UTC on GitHub Actions. It runs the tests, draws a
fresh OpenAlex sample (`python -m app.collect --fresh`), imports it, and commits `data/processed/` to `main`.
Vercel redeploys on that push. If any step fails (tests, OpenAlex budget, fewer than 5,000 papers), nothing is
committed and the site keeps last week's corpus. Run it by hand from the repo's **Actions** tab
("Weekly corpus update" → **Run workflow**). To update locally instead: `scripts/weekly_update.ps1`.

### Using COSMOS day to day

- **Time questions in the assistant:** "what's new last week?", "Mars papers since 2025", "in 2021". The question is
  limited to papers published in that window (`app/rag/timeframe.py`); with no subject left, the newest papers are listed.
  Recent windows carry a notice: the corpus is a sample and OpenAlex indexes new papers with a delay.
- **Assistant filters:** year range, country and topic (`/ask` accepts `year_from`, `year_to`, `country[]`, `topic[]`).
- **Home page:** when the corpus was updated, and "Added in the latest weekly update" (`/papers/new`: papers the last
  import added that were published in the last 30 days; the import records added ids in `manifest.json` → `changes`).
- **Paper pages:** open-access link, OpenAlex record, Google Scholar, copy APA / BibTeX, save to reading list.
- **Library** (`/library`): reading list and saved searches, stored in the browser only (localStorage).
- **Export:** CSV or BibTeX from search results, the Papers table (every match, up to 1,000) and the reading list.
- **Quality filters in the collector** (`app/collect/quality.py`): drops observation logs, supplementary-file records,
  non-English abstracts and abstracts that share no words with their title (usually attached to the wrong record).
- **Weekly email digest** (`python -m app.digest`): new papers matching `digest.json` (topics / keywords). The workflow
  emails it once these repository secrets exist: `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, `DIGEST_TO` (optional
  `SMTP_PORT`, `DIGEST_FROM`; repository variable `COSMOS_URL` for links to your site). Without them the step only logs.

## Connecting the real corpus (stage 11)

**1. Import your processed export.** CSV, JSONL, JSON and Parquet are supported; Parquet also needs `pip install pyarrow`. Run from `backend/`, and do a dry run first: it prints the validation report and writes nothing.

```
.venv\Scripts\python -m app.ingest path\to\papers.parquet --dry-run
.venv\Scripts\python -m app.ingest path\to\papers.parquet
```

Common column names are detected automatically, for example `id`/`uid`, `summary` for the abstract, `year`, `affiliation_country`, `institutions` and `topic_labels`. Override any field with `--map '{"country": "first_affiliation_country"}'`.

List fields can be JSON lists or `;`/`|`-separated values. The importer:
- removes duplicates by DOI and by normalised title;
- skips rows with no title, abstract or valid year;
- takes country only from the mapped affiliation column, never from text;
- puts topics missing from the taxonomy under "Other topics".

The report covers every column used, the share of missing values per field, unrecognised countries, and topics outside the taxonomy. Pass `--taxonomy my_taxonomy.json` to use your own domains (the default is the spec's taxonomy), and `--synthetic` only for test or sample data.

**2. Optional: bring your saved embeddings.**

```
... --embeddings emb.npy --embedding-ids ids.json --embedding-model sentence-transformers/all-MiniLM-L6-v2
```

Rows are matched to papers by `paper_id`, and any paper without an embedding fails the import. Search uses the saved vectors when that model is installed (`requirements-ml.txt`) so queries are embedded in the same space; otherwise search falls back to LSA, and recommendations and opportunities still use the saved vectors. Embeddings computed at startup are cached in `data/processed/.cache/`.

**3. Run in production mode.** Start the API with `DATA_MODE=production` (or `DATA_DIR=<folder>`), then run `npm run dev:api`. The UI takes domains and countries from `GET /taxonomy`, and the "Demo data" badge disappears automatically when no record is synthetic. Check `GET /health`, which reports the data folder, the vector source and the answer provider.

**Scale check, 12,000 synthetic records:** import 1.9 s; API startup 10.8 s, including precomputing opportunities and trends; every endpoint under 55 ms once warm.

## Layout

```
frontend/src/
  types/            production schema (metadata vs NLP-derived fields kept separate)
  services/         DataSource contract + mock / http adapters
  data/mock/        taxonomy + synthetic corpus generator
  components/       cosmic/, ui/, research/, tables/, charts/
  layouts/          AppShell
  pages/            Explore, Search, Papers, EntityPage (topic/country/mission), IndexPages, ComingSoon
backend/app/
  main.py           FastAPI routes
  schemas.py        Pydantic models
  corpus.py         fixed-corpus loader
  analytics.py      stats, trends, profiles, facets, paper queries
  search/           embedders, vector index, hybrid engine, text normalisation
  collect/          OpenAlex collector + rule-based tagger (python -m app.collect)
  ingest/           corpus importer + validation report (python -m app.ingest)
  vectors.py        saved/cached/computed embedding selection
  rag/              grounded assistant + answer providers
backend/tests/      API + search tests
data/mock/          exported demo corpus
```

## Next step
Run the importer on the real export (see above).

"""SQLite / Turso (libSQL) schema for COSMOS historical corpora (1930s-2026).

Design:
- `papers`: full paper metadata + derived JSON, indexed by publication_date, publication_year, country.
- `paper_facets`: normalized (paper_id, kind, value) lookup table for fast faceted filtering.
- `papers_fts`: SQLite FTS5 virtual table for sub-20ms full-text search across 500k+ papers.
- `precomputed_cache`: offline-computed analytics/trends/opportunities/graph snapshots so
  serverless API requests never scan the full corpus or exhaust RAM.
"""

SCHEMA_STATEMENTS: tuple[str, ...] = (
    """
    CREATE TABLE IF NOT EXISTS papers (
        paper_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        abstract TEXT NOT NULL,
        authors_json TEXT NOT NULL,
        publication_date TEXT NOT NULL,
        publication_year INTEGER NOT NULL,
        journal TEXT,
        conference TEXT,
        doi TEXT,
        source_url TEXT,
        open_access_url TEXT,
        country TEXT,
        organizations_json TEXT NOT NULL,
        citation_count INTEGER,
        reference_count INTEGER,
        research_type TEXT NOT NULL,
        is_synthetic INTEGER NOT NULL DEFAULT 0,
        derived_json TEXT NOT NULL
    )
    """,
    "CREATE INDEX IF NOT EXISTS idx_papers_pub_date ON papers(publication_date DESC)",
    "CREATE INDEX IF NOT EXISTS idx_papers_pub_year ON papers(publication_year DESC)",
    "CREATE INDEX IF NOT EXISTS idx_papers_country ON papers(country)",
    "CREATE INDEX IF NOT EXISTS idx_papers_title ON papers(title COLLATE NOCASE)",
    """
    CREATE TABLE IF NOT EXISTS paper_facets (
        paper_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY (kind, value, paper_id)
    )
    """,
    "CREATE INDEX IF NOT EXISTS idx_paper_facets_pid ON paper_facets(paper_id)",
    """
    CREATE VIRTUAL TABLE IF NOT EXISTS papers_fts USING fts5(
        paper_id UNINDEXED,
        title,
        abstract,
        topics,
        missions,
        methods,
        technologies,
        keywords,
        tokenize='porter unicode61'
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS precomputed_cache (
        cache_key TEXT PRIMARY KEY,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
    """,
)

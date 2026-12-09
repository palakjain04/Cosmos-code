"""Prebuilt search index, written by the importer so the API starts in seconds.

Fitting LSA and TF-IDF on ~10,000 papers takes from tens of seconds to minutes, which is too slow for a
serverless host that restarts the API after quiet periods. The importer fits them once and saves them
next to papers.json; the API loads them when they match the corpus (papers_sha256 in manifest.json)
and otherwise fits them itself, as before.
"""
from __future__ import annotations

import json
import logging
from pathlib import Path

import joblib
import numpy as np

from .embedders import LsaEmbedder
from .engine import doc_text, fit_sparse

log = logging.getLogger("cosmos.prebuilt")
FILE = "search_index.joblib"
VERSION = 1


def build(papers, papers_sha256: str) -> dict:
    docs = [doc_text(p) for p in papers]
    lsa = LsaEmbedder()
    vectors = lsa.fit(docs).astype(np.float32)
    lsa.svd.components_ = lsa.svd.components_.astype(np.float32)  # halves the file; plenty of precision
    tfidf, sparse = fit_sparse(docs)
    return {"version": VERSION, "papers_sha256": papers_sha256, "lsa_vec": lsa.vec, "lsa_svd": lsa.svd,
            "doc_vectors": vectors, "tfidf": tfidf, "sparse": sparse.astype(np.float32)}


def save(index: dict, data_dir: Path) -> Path:
    path = data_dir / FILE
    joblib.dump(index, path, compress=3)
    return path


def load(data_dir: Path) -> dict | None:
    """The saved index, or None when it's missing or was built for a different papers.json."""
    path, manifest = data_dir / FILE, data_dir / "manifest.json"
    if not (path.exists() and manifest.exists()):
        return None
    want = json.loads(manifest.read_text(encoding="utf-8")).get("papers_sha256")
    try:
        index = joblib.load(path)
    except Exception as e:  # corrupt file or incompatible library version: rebuild in memory instead
        log.warning("Ignoring %s (%s)", FILE, type(e).__name__)
        return None
    if index.get("version") != VERSION or index.get("papers_sha256") != want:
        log.warning("Ignoring %s: it was built for a different papers.json. Re-run the importer.", FILE)
        return None
    return index


def lsa_embedder(index: dict) -> LsaEmbedder:
    emb = LsaEmbedder()
    emb.vec, emb.svd = index["lsa_vec"], index["lsa_svd"]
    return emb

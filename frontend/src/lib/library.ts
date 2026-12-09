/** Reading list and saved searches, kept in this browser only (no accounts, nothing sent anywhere). */
import { useSyncExternalStore } from "react";
import type { Paper } from "../types";

export interface SavedPaper { paper: Paper; saved_at: string }
export interface SavedSearch { id: string; label: string; kind: "search" | "papers" | "assistant"; url: string; saved_at: string }
interface Library { papers: SavedPaper[]; searches: SavedSearch[] }

const KEY = "cosmos.library.v1";
const EMPTY: Library = { papers: [], searches: [] };
let cache: Library | null = null;
const listeners = new Set<() => void>();

function read(): Library {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY; // private mode or blocked storage: the library works for this visit only
  }
  return cache!;
}

function write(next: Library) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; listeners.forEach((l) => l()); } });
}

const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export function useLibrary() {
  const lib = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ...lib,
    isSaved: (id: string) => lib.papers.some((x) => x.paper.paper_id === id),
    togglePaper: (paper: Paper) => {
      const cur = read();
      write(cur.papers.some((x) => x.paper.paper_id === paper.paper_id)
        ? { ...cur, papers: cur.papers.filter((x) => x.paper.paper_id !== paper.paper_id) }
        : { ...cur, papers: [{ paper, saved_at: new Date().toISOString() }, ...cur.papers] });
    },
    hasSearch: (url: string) => lib.searches.some((s) => s.url === url),
    toggleSearch: (s: Omit<SavedSearch, "id" | "saved_at">) => {
      const cur = read();
      write(cur.searches.some((x) => x.url === s.url)
        ? { ...cur, searches: cur.searches.filter((x) => x.url !== s.url) }
        : { ...cur, searches: [{ ...s, id: `s${Date.now()}`, saved_at: new Date().toISOString() }, ...cur.searches] });
    },
    removeSearch: (id: string) => { const cur = read(); write({ ...cur, searches: cur.searches.filter((x) => x.id !== id) }); },
  };
}

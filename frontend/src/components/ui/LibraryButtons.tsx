import { useState } from "react";
import { useLocation } from "react-router-dom";
import { apa, bibtex, exportPapers } from "../../lib/citation";
import { useLibrary } from "../../lib/library";
import type { Paper } from "../../types";

const pill = "rounded-full px-4 py-1.5 text-sm transition";

export function SavePaperButton({ paper }: { paper: Paper }) {
  const lib = useLibrary();
  const saved = lib.isSaved(paper.paper_id);
  return (
    <button type="button" onClick={() => lib.togglePaper(paper)} aria-pressed={saved}
      className={`${pill} ${saved ? "bg-mint-100 font-medium text-navy-900" : "bg-white/70 text-navy-700 hover:bg-white"}`}>
      {saved ? "★ In reading list" : "☆ Save to reading list"}
    </button>
  );
}

/** Saves the current page's URL (search, filtered table, or assistant question) to the library. */
export function SaveSearchButton({ label, kind }: { label: string; kind: "search" | "papers" | "assistant" }) {
  const loc = useLocation();
  const url = loc.pathname + loc.search;
  const lib = useLibrary();
  const saved = lib.hasSearch(url);
  return (
    <button type="button" onClick={() => lib.toggleSearch({ label, kind, url })} aria-pressed={saved}
      className={`${pill} ${saved ? "bg-mint-100 font-medium text-navy-900" : "glass text-navy-700 hover:bg-white"}`}>
      {saved ? "★ Saved" : "☆ Save this search"}
    </button>
  );
}

export function CopyCitation({ paper }: { paper: Paper }) {
  const [done, setDone] = useState<string | null>(null);
  const copy = async (kind: "APA" | "BibTeX") => {
    const text = kind === "APA" ? apa(paper) : bibtex(paper);
    try { await navigator.clipboard.writeText(text); setDone(kind); }
    catch { window.prompt(`Copy the ${kind} citation:`, text); }
    setTimeout(() => setDone(null), 2000);
  };
  return (
    <>
      {(["APA", "BibTeX"] as const).map((k) => (
        <button key={k} type="button" onClick={() => void copy(k)} className={`${pill} bg-white/70 text-navy-700 hover:bg-white`}>
          {done === k ? "Copied ✓" : `Copy ${k}`}
        </button>
      ))}
    </>
  );
}

/** Export buttons. `load` fetches the papers only when clicked (e.g. every page of a query). */
export function ExportButtons({ load, name, disabled }: { load: () => Promise<Paper[]>; name: string; disabled?: boolean }) {
  const [busy, setBusy] = useState(false);
  const run = async (format: "csv" | "bib") => {
    setBusy(true);
    try { exportPapers(await load(), format, name); } finally { setBusy(false); }
  };
  return (
    <span className="inline-flex gap-1.5">
      {(["csv", "bib"] as const).map((f) => (
        <button key={f} type="button" disabled={busy || disabled} onClick={() => void run(f)}
          className={`${pill} glass text-navy-700 hover:bg-white disabled:opacity-40`}>
          {busy ? "Exporting…" : f === "csv" ? "Export CSV" : "Export BibTeX"}
        </button>
      ))}
    </span>
  );
}

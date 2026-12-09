import { Link } from "react-router-dom";
import { PaperCard } from "../components/research/cards";
import { ExportButtons } from "../components/ui/LibraryButtons";
import { EmptyState, GlassCard, SectionHeader } from "../components/ui/primitives";
import { useLibrary } from "../lib/library";

const KIND_LABEL = { search: "Search", papers: "Papers table", assistant: "Assistant question" } as const;

export function LibraryPage() {
  const lib = useLibrary();
  return (
    <div className="container-cosmos space-y-14 py-10">
      <div>
        <p className="eyebrow">Your library</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Reading list and saved searches</h1>
        <p className="mt-2 max-w-2xl text-navy-500">
          Saved in this browser only: nothing is sent to a server, and it won't appear on another device. Saved searches re-run on the
          latest corpus, so they pick up each Sunday's new papers.
        </p>
      </div>

      <section>
        <SectionHeader eyebrow="Saved searches" title={`${lib.searches.length} saved`} />
        {lib.searches.length === 0
          ? <EmptyState title="No saved searches yet." hint="Use “☆ Save this search” on search results, the Papers table or the Assistant." />
          : (
            <GlassCard className="divide-y divide-lavender-100">
              {lib.searches.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <Link to={s.url} className="font-medium text-navy-900 hover:text-violet-600">{s.label}</Link>
                    <p className="text-xs text-navy-500">{KIND_LABEL[s.kind]} · saved {new Date(s.saved_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={s.url} className="rounded-full bg-violet-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-violet-600">Run</Link>
                    <button type="button" onClick={() => lib.removeSearch(s.id)} className="rounded-full bg-white/70 px-4 py-1.5 text-sm text-navy-700 hover:bg-white">Remove</button>
                  </div>
                </div>
              ))}
            </GlassCard>
          )}
      </section>

      <section>
        <SectionHeader eyebrow="Reading list" title={`${lib.papers.length} paper${lib.papers.length === 1 ? "" : "s"}`}
          action={lib.papers.length > 0 ? <ExportButtons name="cosmos-reading-list" load={async () => lib.papers.map((x) => x.paper)} /> : undefined} />
        {lib.papers.length === 0
          ? <EmptyState title="Your reading list is empty." hint="Open any paper and click “☆ Save to reading list”." />
          : <div className="grid gap-4 lg:grid-cols-2">{lib.papers.map((x) => <PaperCard key={x.paper.paper_id} paper={x.paper} />)}</div>}
      </section>
    </div>
  );
}

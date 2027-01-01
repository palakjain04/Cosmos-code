import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { shuffled } from "../../lib/jigsaw";
import { CONNECTION_BOARDS, type ConnectionGroup } from "../../lib/games/connectionsData";

const MAX_MISTAKES = 4;

const TIER_BG: Record<ConnectionGroup["tier"], string> = {
  0: "bg-[#f4df8c] text-[#101c30] border-[#d8b44a]",
  1: "bg-mint-200 text-navy-900 border-mint-300",
  2: "bg-lavender-200 text-navy-900 border-lavender-300",
  3: "bg-blush-200 text-navy-900 border-blush-300",
};

export function CosmicConnectionsPage() {
  const [boardIdx, setBoardIdx] = useState(0);
  const board = CONNECTION_BOARDS[boardIdx];

  const [order, setOrder] = useState<string[]>(() => shuffled(board.groups.flatMap((g) => [...g.items])));
  const [selected, setSelected] = useState<string[]>([]);
  const [solved, setSolved] = useState<ConnectionGroup[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [tried, setTried] = useState<Set<string>>(() => new Set());

  const loadBoard = (idx: number) => {
    const next = CONNECTION_BOARDS[idx];
    setBoardIdx(idx);
    setOrder(shuffled(next.groups.flatMap((g) => [...g.items])));
    setSelected([]);
    setSolved([]);
    setMistakes(0);
    setMessage(null);
    setTried(new Set());
  };

  const solvedSet = useMemo(() => new Set(solved.flatMap((g) => [...g.items])), [solved]);
  const remaining = order.filter((item) => !solvedSet.has(item));
  const won = solved.length === 4;
  const lost = !won && mistakes >= MAX_MISTAKES;
  const finished = won || lost;

  const toggle = (item: string) => {
    if (finished) return;
    setMessage(null);
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : prev.length < 4 ? [...prev, item] : prev,
    );
  };

  const submit = () => {
    if (selected.length !== 4 || finished) return;
    const sig = [...selected].sort().join("|");
    if (tried.has(sig)) {
      setMessage("Already guessed that combination.");
      return;
    }
    setTried((s) => new Set(s).add(sig));

    const match = board.groups.find((g) => g.items.every((x) => selected.includes(x)));
    if (match) {
      setSolved((prev) => [...prev, match]);
      setSelected([]);
      setMessage(`Found: ${match.title}!`);
      return;
    }

    const oneAway = board.groups.some((g) => g.items.filter((x) => selected.includes(x)).length === 3);
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    if (nextMistakes >= MAX_MISTAKES) {
      setSolved(board.groups);
      setSelected([]);
      setMessage("Out of attempts — here are all four connections.");
    } else {
      setMessage(oneAway ? "So close — one away!" : "Not a group. Try another combination.");
    }
  };

  return (
    <div className="container-cosmos max-w-3xl py-10">
      <CosmicCelebration active={won} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 sm:text-4xl">Cosmic Connections</h1>
          <p className="mt-1 text-sm text-navy-500">Group 16 space terms into 4 hidden categories of 4.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CONNECTION_BOARDS.map((b, i) => (
            <button key={b.id} type="button" onClick={() => loadBoard(i)} aria-pressed={i === boardIdx}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${i === boardIdx ? "bg-violet-500 text-white" : "bg-white/70 text-navy-700 hover:bg-lavender-50"}`}>
              #{i + 1}
            </button>
          ))}
        </div>
      </div>

      <GlassCard className="mt-6 p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-navy-900">Board #{boardIdx + 1}: {board.name}</span>
          <span className="text-navy-700">
            Mistakes left: {"●".repeat(Math.max(0, MAX_MISTAKES - mistakes))}{"○".repeat(Math.min(MAX_MISTAKES, mistakes))}
          </span>
        </div>

        {/* Solved categories */}
        {solved.length > 0 && (
          <div className="mb-3 space-y-2">
            {solved.map((g) => (
              <div key={g.title} className={`rounded-lg border px-4 py-3 text-center ${TIER_BG[g.tier]}`}>
                <p className="text-sm font-bold uppercase tracking-wide">{g.title}</p>
                <p className="mt-0.5 text-xs font-semibold tracking-wider opacity-90">{g.items.join(" · ")}</p>
                <p className="mt-1 text-xs opacity-85">{g.note}</p>
              </div>
            ))}
          </div>
        )}

        {/* Remaining 4x4 grid */}
        {remaining.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
            {remaining.map((item) => {
              const isSel = selected.includes(item);
              return (
                <button key={item} type="button" onClick={() => toggle(item)} aria-pressed={isSel}
                  className={`flex min-h-[4.2rem] items-center justify-center rounded-lg border px-2 py-3 text-center text-xs font-bold tracking-wide transition sm:text-sm ${
                    isSel
                      ? "border-violet-500 bg-violet-500 text-white shadow-sm"
                      : "border-lavender-200/80 bg-white/80 text-navy-900 hover:bg-lavender-50"
                  }`}>
                  {item}
                </button>
              );
            })}
          </div>
        )}

        {message && (
          <p role="status" className="mt-4 text-center text-sm font-medium text-violet-600">{message}</p>
        )}

        {!finished ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={() => setOrder(shuffled(order))}
              className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white">
              Shuffle
            </button>
            <button type="button" disabled={selected.length === 0} onClick={() => setSelected([])}
              className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white disabled:opacity-50">
              Deselect all
            </button>
            <button type="button" disabled={selected.length !== 4} onClick={submit}
              className="rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600 disabled:opacity-50">
              Submit ({selected.length}/4)
            </button>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => loadBoard((boardIdx + 1) % CONNECTION_BOARDS.length)}
              className="rounded-md bg-violet-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-600">
              Next board →
            </button>
            <button type="button" onClick={() => loadBoard(boardIdx)}
              className="rounded-md bg-white/80 px-4 py-2.5 text-sm font-medium text-navy-700 hover:bg-white">
              Replay board
            </button>
            <Link to="/quiz" className="text-sm font-medium text-violet-600 hover:underline">All games</Link>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

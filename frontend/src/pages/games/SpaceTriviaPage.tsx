import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { shuffled } from "../../lib/jigsaw";
import { TRIVIA_CATEGORIES, TRIVIA_QUESTIONS, type TriviaCategory, type TriviaDifficulty, type TriviaQuestion } from "../../lib/games/triviaData";

const BEST_KEY = "cosmos.trivia.best";
const RANKS = [
  [0, "Stargazer", "🔭"],
  [0.45, "Flight Engineer", "🛰️"],
  [0.7, "Orbital Pilot", "🚀"],
  [0.9, "Galactic Commander", "🌌"],
] as const;

type Mode = "10" | "20" | "survival";

function loadBest(): number {
  try {
    const n = Number(localStorage.getItem(BEST_KEY) ?? 0);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch { return 0; }
}

function saveBest(n: number) {
  try { localStorage.setItem(BEST_KEY, String(n)); } catch { /* ignore */ }
}

export function SpaceTriviaPage() {
  const [category, setCategory] = useState<TriviaCategory | "All">("All");
  const [difficulty, setDifficulty] = useState<TriviaDifficulty | "mixed">("mixed");
  const [mode, setMode] = useState<Mode>("10");
  const [deck, setDeck] = useState<TriviaQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [best, setBest] = useState(loadBest);

  const pool = useMemo(() => {
    return TRIVIA_QUESTIONS.filter(
      (q) => (category === "All" || q.category === category) && (difficulty === "mixed" || q.difficulty === difficulty),
    );
  }, [category, difficulty]);

  const start = () => {
    const ordered = shuffled(pool);
    const limit = mode === "survival" ? ordered.length : Math.min(Number(mode), ordered.length);
    setDeck(ordered.slice(0, limit));
    setIdx(0);
    setPicked(null);
    setScore(0);
    setCorrect(0);
    setStreak(0);
    setLives(3);
  };

  const q = deck && idx < deck.length ? deck[idx] : null;
  const finished = deck !== null && (idx >= deck.length || (mode === "survival" && lives <= 0));
  const opts = useMemo(() => (q ? shuffled(q.options) : []), [q]);

  const choose = (opt: string) => {
    if (!q || picked !== null) return;
    setPicked(opt);
    if (opt === q.answer) {
      const nextScore = score + 100 + streak * 25;
      setScore(nextScore);
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
      if (nextScore > best) {
        setBest(nextScore);
        saveBest(nextScore);
      }
    } else {
      setStreak(0);
      if (mode === "survival") setLives((l) => l - 1);
    }
  };

  const next = () => {
    setPicked(null);
    setIdx((i) => i + 1);
  };

  const answered = Math.max(1, mode === "survival" ? idx + (picked ? 1 : 0) : deck?.length ?? 1);
  const ratio = correct / answered;
  const rank = [...RANKS].reverse().find(([min]) => ratio >= min) ?? RANKS[0];

  return (
    <div className="container-cosmos max-w-3xl py-10">
      <CosmicCelebration active={finished && ratio >= 0.7 && correct >= 3} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <h1 className="mt-1 text-3xl font-bold text-navy-900 sm:text-4xl">Space Trivia</h1>
      <p className="mt-1 text-sm text-navy-500">60 curated questions across planetary science, rockets, deep space, astronauts, and ISRO.</p>

      {deck === null ? (
        <GlassCard className="mt-6 p-6 sm:p-8">
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">Category</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(["All", ...TRIVIA_CATEGORIES] as const).map((c) => (
                  <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition ${category === c ? "bg-violet-500 text-white" : "bg-white/70 text-navy-700 hover:bg-lavender-50"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">Difficulty</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {(["mixed", "cadet", "astronaut", "commander"] as const).map((d) => (
                  <button key={d} type="button" onClick={() => setDifficulty(d)} aria-pressed={difficulty === d}
                    className={`rounded-full px-3.5 py-1.5 text-sm capitalize transition ${difficulty === d ? "bg-violet-500 text-white" : "bg-white/70 text-navy-700 hover:bg-lavender-50"}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">Game mode</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {([["10", "Quick (10)"], ["20", "Extended (20)"], ["survival", "Survival (3 lives ❤️❤️❤️)"]] as const).map(([m, label]) => (
                  <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition ${mode === m ? "bg-violet-500 text-white" : "bg-white/70 text-navy-700 hover:bg-lavender-50"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-lavender-200/70 pt-5">
              <p className="text-sm text-navy-500">
                <b className="text-navy-900">{pool.length}</b> matching questions · Best score <b className="tabular-nums text-navy-900">{best}</b>
              </p>
              <button type="button" disabled={pool.length === 0} onClick={start}
                className="rounded-md bg-violet-500 px-6 py-2.5 font-medium text-white hover:bg-violet-600 disabled:opacity-50">
                Launch quiz →
              </button>
            </div>
          </div>
        </GlassCard>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Score <b className="tabular-nums">{score}</b></span>
            <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Streak {streak > 0 ? "🔥".repeat(Math.min(streak, 5)) : "—"}</span>
            {mode === "survival" && (
              <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Lives {"❤️".repeat(Math.max(0, lives))}{"🖤".repeat(Math.max(0, 3 - lives))}</span>
            )}
            {!finished && <span className="rounded-md bg-lavender-100 px-3 py-1.5 text-violet-600">Q {idx + 1} of {deck.length}</span>}
            <button type="button" onClick={() => setDeck(null)} className="ml-auto text-xs font-medium text-navy-500 hover:text-violet-600">
              Change settings
            </button>
          </div>

          {!finished && (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/60" aria-hidden>
              <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-violet-500 transition-all" style={{ width: `${(idx / deck.length) * 100}%` }} />
            </div>
          )}

          <GlassCard className="mt-5 p-6 sm:p-8">
            {finished ? (
              <div className="text-center">
                <p className="text-6xl" aria-hidden>{rank[2]}</p>
                <h2 className="mt-3 text-3xl font-bold text-navy-900">{rank[1]}</h2>
                <p className="mt-2 text-navy-700">
                  {correct} correct · <b className="tabular-nums">{score}</b> points{score >= best && score > 0 ? " · new best!" : ""}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={start} className="rounded-md bg-violet-500 px-6 py-2.5 font-medium text-white hover:bg-violet-600">Play again</button>
                  <button type="button" onClick={() => setDeck(null)} className="rounded-md bg-white/70 px-5 py-2.5 text-sm font-medium text-navy-700 hover:bg-white">Change category</button>
                  <Link to="/quiz" className="rounded-md bg-white/70 px-5 py-2.5 text-sm font-medium text-navy-700 hover:bg-white">All games</Link>
                </div>
              </div>
            ) : q && (
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-navy-500">
                  <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 font-medium text-violet-600">{q.category}</span>
                  <span className="rounded-full bg-white/70 px-2.5 py-0.5 capitalize">{q.difficulty}</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold text-navy-900">{q.question}</h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {opts.map((o) => {
                    const mark = picked === null ? "" : o === q.answer ? "right" : o === picked ? "wrong" : "dim";
                    return (
                      <button key={o} type="button" disabled={picked !== null} onClick={() => choose(o)}
                        className={`rounded-md px-4 py-3 text-left text-navy-900 transition ${{ "": "bg-white/70 hover:bg-lavender-50", right: "bg-mint-100 font-semibold ring-2 ring-mint-300", wrong: "bg-blush-100 line-through ring-2 ring-blush-200", dim: "bg-white/40 opacity-60" }[mark]}`}>
                        {o}
                      </button>
                    );
                  })}
                </div>
                {picked !== null && (
                  <div role="status" className={`mt-6 rounded-xl p-4 ${picked === q.answer ? "bg-mint-100/80" : "bg-blush-100/80"}`}>
                    <p className="font-semibold text-navy-900">
                      {picked === q.answer ? "Correct! ✨" : `Not quite — the answer is ${q.answer}.`}
                    </p>
                    <p className="mt-1 text-sm text-navy-700">{q.explain}</p>
                    <button type="button" autoFocus onClick={next}
                      className="mt-4 rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
                      {mode === "survival" && lives <= 0 ? "See results →" : idx + 1 >= deck.length ? "Finish →" : "Next question →"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </GlassCard>
        </>
      )}
    </div>
  );
}

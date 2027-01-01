import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { dailyWordIndex, evaluateGuess, SPACE_WORDS, type TileState } from "../../lib/games/wordleData";

const MAX_GUESSES = 6;
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const STATS_KEY = "cosmos.wordle.stats";

interface WordleStats {
  played: number;
  won: number;
  streak: number;
  bestStreak: number;
}

function loadStats(): WordleStats {
  try {
    const raw = JSON.parse(localStorage.getItem(STATS_KEY) ?? "null");
    if (raw && typeof raw.played === "number") return raw as WordleStats;
  } catch { /* storage unavailable */ }
  return { played: 0, won: 0, streak: 0, bestStreak: 0 };
}

function saveStats(s: WordleStats) {
  try { localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

const TILE_CLS: Record<TileState, string> = {
  correct: "border-mint-300 bg-mint-200 text-navy-900 font-bold",
  present: "border-[#d8b44a] bg-[#f4df8c] text-[#101c30] font-bold",
  absent: "border-lavender-200 bg-lavender-100/70 text-navy-500",
  empty: "border-lavender-200/80 bg-white/70 text-navy-900",
};

const KEY_PRIORITY: Record<TileState, number> = { empty: 0, absent: 1, present: 2, correct: 3 };

export function AstroWordlePage() {
  const [mode, setMode] = useState<"daily" | "endless">("daily");
  const [wordIdx, setWordIdx] = useState(() => dailyWordIndex());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<WordleStats>(loadStats);

  const entry = SPACE_WORDS[wordIdx];
  const won = guesses.includes(entry.word);
  const lost = !won && guesses.length >= MAX_GUESSES;
  const finished = won || lost;

  const startNew = (nextMode: "daily" | "endless") => {
    setMode(nextMode);
    setGuesses([]);
    setCurrent("");
    setShowHint(false);
    setNotice(null);
    setCopied(false);
    if (nextMode === "daily") {
      setWordIdx(dailyWordIndex());
    } else {
      let next = Math.floor(Math.random() * SPACE_WORDS.length);
      if (next === wordIdx && SPACE_WORDS.length > 1) next = (next + 1) % SPACE_WORDS.length;
      setWordIdx(next);
    }
  };

  const submit = useCallback(() => {
    if (finished) return;
    if (current.length !== 5) {
      setNotice("Enter a 5-letter word");
      return;
    }
    const guess = current.toUpperCase();
    const nextGuesses = [...guesses, guess];
    setGuesses(nextGuesses);
    setCurrent("");
    setNotice(null);

    const didWin = guess === entry.word;
    const didEnd = didWin || nextGuesses.length >= MAX_GUESSES;
    if (didEnd) {
      setStats((prev) => {
        const streak = didWin ? prev.streak + 1 : 0;
        const next: WordleStats = {
          played: prev.played + 1,
          won: prev.won + (didWin ? 1 : 0),
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
        };
        saveStats(next);
        return next;
      });
    }
  }, [current, entry.word, finished, guesses]);

  const onKey = useCallback((key: string) => {
    if (finished) return;
    if (key === "ENTER") {
      submit();
      return;
    }
    if (key === "BACKSPACE") {
      setCurrent((c) => c.slice(0, -1));
      setNotice(null);
      return;
    }
    if (/^[A-Z]$/.test(key) && current.length < 5) {
      setCurrent((c) => c + key);
      setNotice(null);
    }
  }, [current.length, finished, submit]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter") onKey("ENTER");
      else if (e.key === "Backspace") onKey("BACKSPACE");
      else if (/^[a-zA-Z]$/.test(e.key)) onKey(e.key.toUpperCase());
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey]);

  const keyStates = useMemo(() => {
    const map: Record<string, TileState> = {};
    for (const g of guesses) {
      const ev = evaluateGuess(g, entry.word);
      g.split("").forEach((ch, i) => {
        if (KEY_PRIORITY[ev[i]] > KEY_PRIORITY[map[ch] ?? "empty"]) map[ch] = ev[i];
      });
    }
    return map;
  }, [entry.word, guesses]);

  const shareGrid = () => {
    const emoji = guesses
      .map((g) => evaluateGuess(g, entry.word).map((s) => (s === "correct" ? "🟩" : s === "present" ? "🟨" : "⬛")).join(""))
      .join("\n");
    const text = `COSMOS AstroWordle (${mode === "daily" ? "Daily" : "Endless"}) ${won ? guesses.length : "X"}/${MAX_GUESSES}\n${emoji}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  return (
    <div className="container-cosmos max-w-2xl py-10">
      <CosmicCelebration active={won} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 sm:text-4xl">AstroWordle</h1>
          <p className="mt-1 text-sm text-navy-500">Guess the 5-letter space term in 6 tries.</p>
        </div>
        <div role="group" aria-label="Game mode" className="inline-flex rounded-md bg-white/70 p-1 text-sm">
          {(["daily", "endless"] as const).map((m) => (
            <button key={m} type="button" onClick={() => startNew(m)} aria-pressed={mode === m}
              className={`rounded-md px-3 py-1 capitalize transition ${mode === m ? "bg-violet-500 text-white" : "text-navy-700 hover:bg-lavender-50"}`}>
              {m === "daily" ? "Daily word" : "Endless"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-navy-700">
        <span className="rounded-md bg-white/70 px-3 py-1.5">Category: <b>{entry.category}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1.5">Won: <b className="tabular-nums">{stats.won}/{stats.played}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1.5">Streak: <b className="tabular-nums">{stats.streak}</b> (Best {stats.bestStreak})</span>
        {!finished && !showHint && (
          <button type="button" onClick={() => setShowHint(true)} className="ml-auto text-sm font-medium text-violet-600 hover:underline">
            Need a cosmic hint?
          </button>
        )}
      </div>

      {showHint && !finished && (
        <p className="mt-3 rounded-lg border border-blush-200 bg-white/70 px-4 py-2.5 text-sm text-navy-700">
          <span className="font-semibold text-navy-900">✦ Hint: </span>{entry.hint}
        </p>
      )}

      <GlassCard className="mt-5 p-5 sm:p-7">
        {/* 6x5 Board */}
        <div className="mx-auto grid max-w-xs gap-2" role="grid" aria-label="AstroWordle board">
          {Array.from({ length: MAX_GUESSES }, (_, rowIdx) => {
            const submitted = rowIdx < guesses.length;
            const text = submitted ? guesses[rowIdx] : rowIdx === guesses.length ? current : "";
            const evals = submitted ? evaluateGuess(text, entry.word) : Array<TileState>(5).fill("empty");
            return (
              <div key={rowIdx} role="row" className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }, (_, colIdx) => {
                  const ch = text[colIdx] ?? "";
                  return (
                    <div key={colIdx} role="gridcell"
                      className={`grid aspect-square place-items-center rounded-md border-2 font-display text-2xl uppercase transition-all ${TILE_CLS[evals[colIdx]]} ${!submitted && ch ? "scale-[1.03] border-violet-500" : ""}`}>
                      {ch}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {notice && <p role="alert" className="mt-3 text-center text-sm font-medium text-violet-600">{notice}</p>}

        {/* On-screen keyboard */}
        {!finished && (
          <div className="mt-6 space-y-1.5 select-none">
            {ROWS.map((row, rIdx) => (
              <div key={row} className="flex justify-center gap-1 sm:gap-1.5">
                {rIdx === 2 && (
                  <button type="button" onClick={() => onKey("ENTER")}
                    className="rounded-md bg-violet-500 px-2.5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 sm:px-3.5">
                    ENTER
                  </button>
                )}
                {row.split("").map((ch) => {
                  const st = keyStates[ch] ?? "empty";
                  return (
                    <button key={ch} type="button" onClick={() => onKey(ch)}
                      className={`min-w-[2rem] flex-1 max-w-[2.6rem] rounded-md border py-2.5 text-sm font-semibold transition sm:text-base ${TILE_CLS[st]} hover:brightness-95`}>
                      {ch}
                    </button>
                  );
                })}
                {rIdx === 2 && (
                  <button type="button" onClick={() => onKey("BACKSPACE")} aria-label="Backspace"
                    className="rounded-md border border-lavender-200 bg-white/80 px-2.5 py-2.5 text-xs font-semibold text-navy-700 hover:bg-lavender-50 sm:px-3.5">
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Reveal & Educational Fact */}
        {finished && (
          <div role="status" className="mt-6 rounded-xl border border-lavender-200 bg-lavender-100/90 p-5">
            <p className="text-sm font-semibold text-violet-600">
              {won ? `Solved in ${guesses.length} ${guesses.length === 1 ? "try" : "tries"} ✨` : "Out of tries — transmission decoded"}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-wider text-navy-900">{entry.word}</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-700">{entry.fact}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => startNew("endless")} className="rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
                Play another word
              </button>
              <button type="button" onClick={shareGrid} className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white">
                {copied ? "Copied grid ✓" : "Share result"}
              </button>
              <Link to={`/search?q=${encodeURIComponent(entry.word.toLowerCase())}`} className="text-sm font-medium text-violet-600 hover:underline">
                Search papers on {entry.word} →
              </Link>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

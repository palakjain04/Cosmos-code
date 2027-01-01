import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SpacecraftImage } from "../components/ui/SpacecraftPhoto";
import { GlassCard } from "../components/ui/primitives";
import { PHOTOS } from "../lib/spacecraftPhotos";
import { api } from "../services";
import type { MissionSummary, Paper, TopicSummary } from "../types";

/**
 * Cosmic Lab: puzzle rounds built from the papers in this corpus, so every answer comes from the data
 * (paper counts and tags as they are in COSMOS, not claims about the whole field).
 */

type Round =
  | { kind: "photo"; title: string; photo: (typeof PHOTOS)[number]; options: string[]; answer: string; explain: string; link?: string }
  | { kind: "detective"; title: string; clue: string; options: string[]; answer: string; explain: string; link: string }
  | { kind: "sorter"; title: string; clue: string; options: string[]; answer: string; explain: string; link: string }
  | { kind: "odd"; title: string; options: string[]; answer: string; explain: string; link: string }
  | { kind: "rank"; title: string; items: { name: string; count: number }[]; explain: string; link: string }
  | { kind: "scramble"; title: string; scrambled: string; hint: string; answer: string; explain: string; link: string };

const ROUND_LABEL: Record<Round["kind"], [string, string]> = {
  photo: ["🛰️", "Spot the spacecraft"],
  detective: ["🔍", "Mission detective"],
  sorter: ["🧪", "Topic sorter"],
  odd: ["🧩", "Odd one out"],
  rank: ["📊", "Rank the research"],
  scramble: ["🔤", "Unscramble the mission"],
};

const RANKS = [
  [0, "Space Cadet", "🧑‍🚀"], [0.4, "Mission Specialist", "🛰️"], [0.65, "Astronaut", "🚀"], [0.85, "Mission Commander", "🌌"],
] as const;
const BEST_KEY = "cosmos.lab.best";

const rnd = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pickOthers = (all: string[], answer: string, n = 3) => shuffle(all.filter((x) => x !== answer)).slice(0, n);
const options = (all: string[], answer: string) => shuffle([answer, ...pickOthers(all, answer)]);
const paperLink = (p: Paper) => `/papers/${encodeURIComponent(p.paper_id)}`;

/** Names a mission goes by, e.g. "Mars 2020 / Perseverance" → ["Mars 2020", "Perseverance"]. */
function aliases(mission: string): string[] {
  const parts = mission.split(/\s*\/\s*|\s*[()]\s*/).map((s) => s.trim()).filter((s) => s.length >= 3);
  const extra = parts.flatMap((s) => (s.includes("-") ? s.split("-").filter((x) => x.length >= 4) : []));
  return [...new Set([...parts, ...extra])].sort((a, b) => b.length - a.length);
}
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function mask(text: string, mission: string): string | null {
  const pattern = aliases(mission).map(escapeRe).join("|");
  if (!pattern) return null;
  const sentences = [text, ...text.split(/(?<=[.!?])\s+/)];
  const hit = sentences.find((s) => s.length < 320 && new RegExp(`\\b(${pattern})`, "i").test(s));
  return hit ? hit.replace(new RegExp(`\\b(${pattern})`, "gi"), "▒▒▒▒▒") : null;
}

async function papersFor(filter: { mission?: string[]; topic?: string[] }, size = 40): Promise<Paper[]> {
  const page = await api.queryPapers({ ...filter, page_size: size, sort: "publication_year", order: "desc" });
  return page.items.map((r) => r.paper);
}

async function buildRounds(missions: MissionSummary[], topics: TopicSummary[]): Promise<Round[]> {
  const mNames = missions.filter((m) => m.paper_count >= 5).map((m) => m.name);
  const bigTopics = topics.filter((t) => t.paper_count >= 10);
  const tNames = bigTopics.map((t) => t.name);
  const out: Round[] = [];

  // 1. Photos of missions that are in this corpus.
  const photoMissions = PHOTOS.filter((p) => mNames.includes(p.mission));
  const photoPool = photoMissions.length >= 4 ? photoMissions : PHOTOS;
  for (const ph of shuffle(photoPool).slice(0, 2)) {
    const m = missions.find((x) => x.name === ph.mission);
    out.push({
      kind: "photo", title: "Which mission is this?", photo: ph, answer: ph.mission,
      options: options(photoPool.map((p) => p.mission), ph.mission),
      explain: m ? `${ph.caption}. ${m.name} appears in ${m.paper_count.toLocaleString()} papers here.` : ph.caption,
      link: m ? `/missions/${m.id}` : undefined,
    });
  }

  // 2. Mission detective: a real sentence with the mission's name hidden.
  const candidates = shuffle(missions.filter((x) => x.paper_count >= 10)).slice(0, 4);
  const lists = await Promise.all(candidates.map((m) => papersFor({ mission: [m.name] })));
  candidates.forEach((m, k) => {
    if (out.filter((r) => r.kind === "detective").length >= 2) return;
    for (const p of shuffle(lists[k])) {
      const clue = mask(p.title, m.name) ?? mask(p.abstract, m.name);
      if (!clue) continue;
      out.push({ kind: "detective", title: "Which mission is this paper about?", clue, answer: m.name, options: options(mNames, m.name),
        explain: `From "${p.title}" (${p.publication_year}).`, link: paperLink(p) });
      return;
    }
  });

  // 3 & 4. Topic sorter and odd one out, fetched in parallel.
  const [t1, t2, a, b] = shuffle(bigTopics);
  const picks = [t1, t2, a, b].filter(Boolean);
  const byTopic = await Promise.all(picks.map((t) => papersFor({ topic: [t.name] })));
  const listOf = (t: TopicSummary) => byTopic[picks.indexOf(t)] ?? [];
  for (const t of [t1, t2].filter(Boolean)) {
    const p = rnd(listOf(t));
    if (!p) continue;
    const wrong = shuffle(tNames.filter((n) => !p.derived.topics.includes(n))).slice(0, 3);
    out.push({ kind: "sorter", title: "Which research topic does this paper belong to?", clue: p.title,
      answer: t.name, options: shuffle([t.name, ...wrong]),
      explain: `COSMOS tagged it with: ${p.derived.topics.join(", ")}.`, link: paperLink(p) });
  }
  if (a && b) {
    const same = shuffle(listOf(a).filter((p) => !p.derived.topics.includes(b.name))).slice(0, 3);
    const odd = shuffle(listOf(b).filter((p) => !p.derived.topics.includes(a.name)))[0];
    if (same.length === 3 && odd) {
      out.push({ kind: "odd", title: `Three of these papers are about "${a.name}". Which one isn't?`,
        options: shuffle([...same, odd].map((p) => p.title)), answer: odd.title,
        explain: `The odd one is about "${b.name}".`, link: paperLink(odd) });
    }
  }

  // 5. Rank: order topics by number of papers in this corpus.
  const distinct = shuffle(bigTopics).reduce<TopicSummary[]>((acc, t) => (acc.some((x) => x.paper_count === t.paper_count) ? acc : [...acc, t]), []).slice(0, 4);
  if (distinct.length === 4) {
    out.push({ kind: "rank", title: "Tap these topics from MOST to FEWEST papers in COSMOS",
      items: distinct.map((t) => ({ name: t.name, count: t.paper_count })),
      explain: "Counts are papers in this corpus, not in all of science.", link: "/topics" });
  }

  // 6. Unscramble a mission name.
  const short = missions.filter((m) => /^[A-Za-z][A-Za-z -]{3,13}$/.test(m.name) && m.paper_count >= 10);
  if (short.length) {
    const m = rnd(short);
    let s = m.name;
    for (let i = 0; i < 5 && s.toLowerCase() === m.name.toLowerCase(); i++) s = shuffle(m.name.replace(/[ -]/g, "").split("")).join("");
    out.push({ kind: "scramble", title: "Unscramble this mission name", scrambled: s.toUpperCase(), answer: m.name,
      hint: `${m.paper_count.toLocaleString()} papers · top topics: ${m.top_topics.slice(0, 2).join(", ") || "—"}`,
      explain: `${m.name}: ${m.paper_count.toLocaleString()} papers in this corpus.`, link: `/missions/${m.id}` });
  }

  // Mix them so puzzle types alternate.
  return shuffle(out);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function Choice({ text, state, onClick }: { text: string; state: "idle" | "right" | "wrong" | "dim"; onClick: () => void }) {
  const cls = {
    idle: "bg-white/70 hover:bg-white hover:-translate-y-0.5",
    right: "bg-mint-100 ring-2 ring-mint-300 font-semibold",
    wrong: "bg-blush-100 ring-2 ring-blush-200 line-through",
    dim: "bg-white/40 opacity-60",
  }[state];
  return (
    <button type="button" disabled={state !== "idle"} onClick={onClick}
      className={`w-full rounded-2xl px-4 py-3 text-left text-navy-900 shadow-glass transition ${cls}`}>{text}</button>
  );
}

function RoundView({ r, onDone }: { r: Round; onDone: (correct: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const [guess, setGuess] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<boolean | null>(null);

  const finish = (ok: boolean) => { setResult(ok); };
  const correctOrder = r.kind === "rank" ? [...r.items].sort((a, b) => b.count - a.count).map((i) => i.name) : [];

  const choose = (o: string) => { if (result !== null) return; setPicked(o); finish("answer" in r && o === r.answer); };
  const stateOf = (o: string): "idle" | "right" | "wrong" | "dim" => {
    if (result === null || !("answer" in r)) return "idle";
    if (o === r.answer) return "right";
    if (o === picked) return "wrong";
    return "dim";
  };

  const tapRank = (name: string) => {
    if (result !== null || order.includes(name)) return;
    const next = [...order, name];
    setOrder(next);
    if (next.length === correctOrder.length) finish(next.every((n, i) => n === correctOrder[i]));
  };

  const [icon, label] = ROUND_LABEL[r.kind];
  return (
    <div>
      <p className="eyebrow">{icon} {label}</p>
      <h2 className="mt-1 text-2xl font-bold text-navy-900">{r.title}</h2>

      {r.kind === "photo" && <SpacecraftImage photo={r.photo} showCaption={result !== null} className="mt-5 [&_img]:h-72" />}
      {(r.kind === "detective" || r.kind === "sorter") && (
        <blockquote className="mt-5 rounded-2xl bg-lavender-100/70 p-5 font-display text-lg leading-relaxed text-navy-900">“{r.clue}”</blockquote>
      )}

      {"options" in r && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {r.options.map((o) => <Choice key={o} text={o} state={stateOf(o)} onClick={() => choose(o)} />)}
        </div>
      )}

      {r.kind === "rank" && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {r.items.map((it) => {
            const pos = order.indexOf(it.name);
            const done = result !== null;
            const right = done && correctOrder.indexOf(it.name) === pos;
            return (
              <button key={it.name} type="button" disabled={pos >= 0 || done} onClick={() => tapRank(it.name)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-glass transition ${pos >= 0 ? (done ? (right ? "bg-mint-100" : "bg-blush-100") : "bg-lavender-100") : "bg-white/70 hover:bg-white"}`}>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white font-bold text-violet-600">{pos >= 0 ? pos + 1 : "?"}</span>
                <span className="text-navy-900">{it.name}{done && <span className="ml-2 text-sm text-navy-500">({it.count.toLocaleString()} papers)</span>}</span>
              </button>
            );
          })}
          {order.length > 0 && result === null && (
            <button type="button" onClick={() => setOrder([])} className="text-left text-sm text-violet-600 hover:underline">Start over</button>
          )}
        </div>
      )}

      {r.kind === "scramble" && (
        <form className="mt-5" onSubmit={(e) => { e.preventDefault(); if (result === null && guess.trim()) finish(norm(guess) === norm(r.answer)); }}>
          <p className="font-display text-4xl font-bold tracking-[0.3em] text-violet-600">{r.scrambled}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <input value={guess} onChange={(e) => setGuess(e.target.value)} disabled={result !== null} placeholder="Your answer"
              aria-label="Your answer" className="min-w-0 flex-1 rounded-md bg-white/80 px-4 py-2.5 text-navy-900 shadow-glass outline-none focus:ring-2 focus:ring-lavender-300" />
            <button type="submit" disabled={result !== null} className="rounded-md bg-violet-500 px-5 py-2.5 font-medium text-white hover:bg-violet-600 disabled:opacity-50">Check</button>
            {!showHint && result === null && <button type="button" onClick={() => setShowHint(true)} className="rounded-md bg-white/70 px-4 py-2.5 text-sm text-navy-700">Hint</button>}
          </div>
          {showHint && <p className="mt-3 text-sm text-navy-500">Hint: {r.hint}</p>}
        </form>
      )}

      {result !== null && (
        <div className={`mt-6 rounded-2xl p-5 ${result ? "bg-mint-100/80" : "bg-blush-100/80"}`} role="status">
          <p className="font-semibold text-navy-900">
            {result ? "Correct! ✨" : r.kind === "rank" ? `Not quite. Right order: ${correctOrder.join(" → ")}` : `Not quite. The answer is ${"answer" in r ? r.answer : ""}.`}
          </p>
          <p className="mt-1 text-sm text-navy-700">{r.explain}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" autoFocus onClick={() => onDone(result)} className="rounded-md bg-violet-500 px-5 py-2 font-medium text-white hover:bg-violet-600">Next →</button>
            {r.link && <Link to={r.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-violet-600 hover:underline">Open the research ↗</Link>}
          </div>
        </div>
      )}
    </div>
  );
}

export function QuizPage() {
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      const n = Number(localStorage.getItem(BEST_KEY) ?? 0);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    } catch {
      return 0;
    }
  });
  const [game, setGame] = useState(0);

  useEffect(() => {
    let live = true;
    setRounds(null); setError(null); setI(0); setScore(0); setCorrect(0); setStreak(0);
    Promise.all([api.getMissions(), api.getTopics()])
      .then(([m, t]) => buildRounds(m, t))
      .then((r) => { if (live) setRounds(r); })
      .catch((e) => { if (live) setError(String(e)); });
    return () => { live = false; };
  }, [game]);

  const finished = rounds !== null && i >= rounds.length;
  const total = rounds?.length ?? 0;
  const rank = useMemo(() => [...RANKS].reverse().find(([min]) => total > 0 && correct / total >= min) ?? RANKS[0], [correct, total]);

  useEffect(() => {
    if (finished && score > best) {
      setBest(score);
      try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* storage unavailable */ }
    }
  }, [finished, score, best]);

  const onDone = (ok: boolean) => {
    if (ok) { setCorrect((c) => c + 1); setScore((s) => s + 100 + streak * 25); setStreak((s) => s + 1); }
    else setStreak(0);
    setI((x) => x + 1);
  };

  return (
    <div className="container-cosmos max-w-3xl py-12">
      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <h1 className="mt-1 text-4xl font-bold text-navy-900">Research puzzles</h1>
      <p className="mt-2 text-navy-500">Every puzzle is built from real papers in COSMOS, so the answers come from the data. New puzzles every game, and new papers every Sunday.</p>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Score <b className="tabular-nums">{score}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Streak {streak > 0 ? "🔥".repeat(Math.min(streak, 5)) : "—"}</span>
        <span className="rounded-md bg-white/70 px-3 py-1.5 text-navy-700">Best <b className="tabular-nums">{best}</b></span>
        {rounds && !finished && <span className="rounded-md bg-lavender-100 px-3 py-1.5 text-violet-600">Puzzle {i + 1} of {total}</span>}
      </div>
      {rounds && !finished && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/60" aria-hidden>
          <div className="h-full rounded-full bg-gradient-to-r from-lavender-300 to-violet-500 transition-all" style={{ width: `${(i / total) * 100}%` }} />
        </div>
      )}

      <GlassCard className="mt-6 p-6 sm:p-8">
        {error && <p className="text-navy-700">Couldn't build the puzzles: {error}</p>}
        {!error && rounds === null && <p className="animate-pulse text-navy-500">Assembling puzzles from the corpus…</p>}
        {rounds && rounds.length === 0 && <p className="text-navy-700">Not enough data to build puzzles yet.</p>}
        {rounds && !finished && rounds[i] && <RoundView key={`${game}-${i}`} r={rounds[i]} onDone={onDone} />}
        {finished && total > 0 && (
          <div className="text-center">
            <p className="text-6xl" aria-hidden>{rank[2]}</p>
            <h2 className="mt-3 text-3xl font-bold text-navy-900">{rank[1]}</h2>
            <p className="mt-2 text-navy-700">You solved {correct} of {total} puzzles · {score} points{score >= best && score > 0 ? " · new best!" : ""}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setGame((g) => g + 1)} className="rounded-md bg-violet-500 px-6 py-2.5 font-medium text-white hover:bg-violet-600">Play again</button>
              <Link to="/missions" className="rounded-md bg-white/70 px-6 py-2.5 font-medium text-navy-700 hover:bg-white">Explore missions</Link>
            </div>
          </div>
        )}
      </GlassCard>
      <GlassCard as="section" className="mt-6 flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className="text-2xl font-bold text-navy-900">Mystery jigsaw</h2>
          <p className="mt-1 text-navy-500">Build a space picture without seeing it first, then guess what it is and where it came from.</p>
        </div>
        <Link to="/quiz/jigsaw" className="rounded-md bg-violet-500 px-6 py-2.5 font-medium text-white hover:bg-violet-600">Choose a puzzle</Link>
      </GlassCard>
      <p className="mt-4 text-xs text-navy-500">Spacecraft photos: NASA Image and Video Library. Paper counts are for this corpus only.</p>
    </div>
  );
}


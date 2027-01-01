import { useState } from "react";
import { Link } from "react-router-dom";
import { SkyPainting } from "../components/cosmic/PaintedSky";
import { GlassCard } from "../components/ui/primitives";

type GameKind = "all" | "word" | "quiz" | "visual";

interface GameCard {
  id: string;
  to: string;
  icon: string;
  title: string;
  badge: string;
  kind: Exclude<GameKind, "all">;
  blurb: string;
  cta: string;
}

const GAMES: GameCard[] = [
  {
    id: "wordle",
    to: "/quiz/wordle",
    icon: "🟩",
    title: "AstroWordle",
    badge: "Daily + Endless",
    kind: "word",
    blurb: "Guess the 5-letter space term in 6 tries—with a new daily cosmic word, hints, and a space fact after every round.",
    cta: "Play Wordle",
  },
  {
    id: "trivia",
    to: "/quiz/trivia",
    icon: "🧠",
    title: "Space Trivia",
    badge: "60 Questions",
    kind: "quiz",
    blurb: "Test your knowledge across Solar System, Rockets, Deep Space, Astronauts, ISRO, and Physics—or try 3-life Survival mode.",
    cta: "Start trivia",
  },
  {
    id: "connections",
    to: "/quiz/connections",
    icon: "🪐",
    title: "Cosmic Connections",
    badge: "6 Boards",
    kind: "word",
    blurb: "Spot the 4 hidden space themes linking 16 tiles—from Galilean moons and ISRO missions to exotic stellar remnants.",
    cta: "Find connections",
  },
  {
    id: "jigsaw",
    to: "/quiz/jigsaw",
    icon: "🧩",
    title: "Mystery Jigsaw",
    badge: "32 NASA Photos",
    kind: "visual",
    blurb: "Piece together a NASA space photograph without seeing it first, guess what it shows, and unlock its science story.",
    cta: "Choose a puzzle",
  },
  {
    id: "research",
    to: "/quiz/research",
    icon: "🔬",
    title: "Research Puzzles",
    badge: "Live Corpus",
    kind: "quiz",
    blurb: "Data-driven rounds generated directly from COSMOS's real research papers—spot spacecraft, rank topics, and play detective.",
    cta: "Play research quiz",
  },
  {
    id: "timeline",
    to: "/quiz/timeline-game",
    icon: "⏳",
    title: "Timeline Sorter",
    badge: "1930 → Today",
    kind: "visual",
    blurb: "Place iconic space milestones from Pluto's discovery to Aditya-L1 into the right chronological slot on a growing timeline.",
    cta: "Sort history",
  },
  {
    id: "memory",
    to: "/quiz/memory",
    icon: "✨",
    title: "Orbit Memory",
    badge: "3 Grid Sizes",
    kind: "visual",
    blurb: "Flip celestial cards to match cosmic pairs across Quick, Classic, or Expert boards—unlocking a space fact with every match.",
    cta: "Play memory",
  },
  {
    id: "hangman",
    to: "/quiz/hangman",
    icon: "📡",
    title: "Signal Decoder",
    badge: "24 Transmissions",
    kind: "word",
    blurb: "Decode garbled deep-space transmissions letter by letter before your 6 signal bars drop out.",
    cta: "Decode signal",
  },
];

const FILTERS: { id: GameKind; label: string }[] = [
  { id: "all", label: "All games (8)" },
  { id: "word", label: "Word & Logic" },
  { id: "quiz", label: "Quizzes" },
  { id: "visual", label: "Visual & History" },
];

export function CosmicLabHubPage() {
  const [filter, setFilter] = useState<GameKind>("all");
  const shown = filter === "all" ? GAMES : GAMES.filter((g) => g.kind === filter);

  return (
    <div className="container-cosmos max-w-5xl py-10">
      <header className="relative isolate overflow-hidden rounded-2xl bg-[#0e1b35] p-7 sm:p-9">
        <SkyPainting className="absolute inset-0 -z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1528]/90 via-[#0b1528]/60 to-transparent" />
        <p className="font-display text-lg italic text-[#e2c860]">Cosmic Lab</p>
        <h1 className="mt-1 text-3xl font-bold text-[#f6f0dc] sm:text-5xl">Space games & puzzles</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#dbe3ea] sm:text-base">
          Eight space-themed games built to play and learn—from daily AstroWordle and 60-question Space Trivia to Cosmic Connections, Mystery Jigsaws, and live-corpus research puzzles.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === f.id ? "bg-[#e2c860] text-[#0e1b35]" : "bg-white/15 text-[#f6f0dc] hover:bg-white/25"
              }`}>
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <GlassCard key={g.id} as="article" className="flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-violet-500/50">
            <div className="flex items-start justify-between gap-3">
              <span aria-hidden className="grid h-12 w-12 place-items-center rounded-xl bg-lavender-100 text-2xl">{g.icon}</span>
              <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 text-xs font-semibold text-violet-600">{g.badge}</span>
            </div>
            <h2 className="mt-4 text-xl font-bold text-navy-900">{g.title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-500">{g.blurb}</p>
            <Link to={g.to}
              className="mt-5 inline-flex items-center justify-center rounded-md bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-600">
              {g.cta} →
            </Link>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

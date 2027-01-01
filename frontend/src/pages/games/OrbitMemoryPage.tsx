import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { shuffled } from "../../lib/jigsaw";

interface SpaceCard {
  id: string;
  icon: string;
  label: string;
  fact: string;
}

const DECK: SpaceCard[] = [
  { id: "saturn", icon: "🪐", label: "Saturn", fact: "Saturn's density is lower than liquid water—and its icy rings span 282,000 km." },
  { id: "mars", icon: "🔴", label: "Mars", fact: "Home to Olympus Mons and Valles Marineris, Mars has a 24-hour-37-minute day." },
  { id: "moon", icon: "🌕", label: "Moon", fact: "The Moon is slowly drifting away from Earth by about 3.8 cm every year." },
  { id: "sun", icon: "☀️", label: "Sun", fact: "The Sun holds 99.86% of the entire mass of our solar system." },
  { id: "comet", icon: "☄️", label: "Comet", fact: "A comet's glowing tail always points away from the Sun, pushed by solar wind." },
  { id: "rocket", icon: "🚀", label: "Rocket", fact: "Rockets work in the vacuum of space by Newton's third law—pushing exhaust backwards." },
  { id: "iss", icon: "🛰️", label: "ISS", fact: "Astronauts aboard the ISS witness 16 sunrises and 16 sunsets every 24 hours." },
  { id: "jwst", icon: "🔭", label: "JWST", fact: "James Webb's 18 gold-coated beryllium mirrors detect infrared light from the first galaxies." },
  { id: "earth", icon: "🌍", label: "Earth", fact: "Earth's magnetosphere shields our atmosphere from the supersonic solar wind." },
  { id: "galaxy", icon: "🌌", label: "Milky Way", fact: "Our home galaxy holds 100–400 billion stars and takes ~230 million years for the Sun to orbit." },
  { id: "astro", icon: "🧑‍🚀", label: "Astronaut", fact: "In microgravity, astronauts grow up to 5 cm taller temporarily as their spines decompress." },
  { id: "blackhole", icon: "⚫", label: "Black Hole", fact: "Near a black hole's event horizon, intense gravity slows down the passage of time." },
];

const SIZES = [
  { id: "quick", label: "Quick (12 cards)", pairs: 6, cols: "grid-cols-3 sm:grid-cols-4" },
  { id: "classic", label: "Classic (16 cards)", pairs: 8, cols: "grid-cols-4" },
  { id: "expert", label: "Expert (24 cards)", pairs: 12, cols: "grid-cols-4 sm:grid-cols-6" },
] as const;

type SizeId = (typeof SIZES)[number]["id"];
interface Tile { uid: string; card: SpaceCard }

const BEST_KEY = "cosmos.memory.best";
function loadBest(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}") || {}; } catch { return {}; }
}
function saveBest(b: Record<string, number>) {
  try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch { /* ignore */ }
}

function makeTiles(pairs: number): Tile[] {
  const chosen = shuffled(DECK).slice(0, pairs);
  return shuffled(chosen.flatMap((card) => [{ uid: `${card.id}-a`, card }, { uid: `${card.id}-b`, card }]));
}

export function OrbitMemoryPage() {
  const [sizeId, setSizeId] = useState<SizeId>("classic");
  const size = SIZES.find((s) => s.id === sizeId)!;
  const [tiles, setTiles] = useState<Tile[]>(() => makeTiles(size.pairs));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [lastFact, setLastFact] = useState<SpaceCard | null>(null);
  const [best, setBest] = useState<Record<string, number>>(loadBest);

  const won = matched.size === size.pairs;

  useEffect(() => {
    if (won) return;
    const t = setInterval(() => { if (!document.hidden) setSeconds((s) => s + 1); }, 1000);
    return () => clearInterval(t);
  }, [won]);

  const reset = (nextSizeId: SizeId = sizeId) => {
    const next = SIZES.find((s) => s.id === nextSizeId)!;
    setSizeId(nextSizeId);
    setTiles(makeTiles(next.pairs));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setSeconds(0);
    setLastFact(null);
  };

  const flip = (tile: Tile) => {
    if (won || flipped.length === 2 || flipped.includes(tile.uid) || matched.has(tile.card.id)) return;
    const next = [...flipped, tile.uid];
    setFlipped(next);
    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = next.map((u) => tiles.find((t) => t.uid === u)!);
      if (a.card.id === b.card.id) {
        const nextMatched = new Set(matched).add(a.card.id);
        setMatched(nextMatched);
        setLastFact(a.card);
        setFlipped([]);
        if (nextMatched.size === size.pairs && nextMoves < (best[sizeId] ?? Infinity)) {
          const updated = { ...best, [sizeId]: nextMoves };
          setBest(updated);
          saveBest(updated);
        }
      } else {
        setTimeout(() => setFlipped([]), 750);
      }
    }
  };

  return (
    <div className="container-cosmos max-w-3xl py-10">
      <CosmicCelebration active={won} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-navy-900 sm:text-4xl">Orbit Memory</h1>
          <p className="mt-1 text-sm text-navy-500">Match celestial pairs and uncover a space fact with every match.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SIZES.map((s) => (
            <button key={s.id} type="button" onClick={() => reset(s.id)} aria-pressed={s.id === sizeId}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${s.id === sizeId ? "bg-violet-500 text-white" : "bg-white/70 text-navy-700 hover:bg-lavender-50"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-navy-700">
        <span className="rounded-md bg-white/70 px-3 py-1">Matches <b className="tabular-nums">{matched.size}/{size.pairs}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1">Moves <b className="tabular-nums">{moves}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1">Time <b className="tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</b></span>
        {best[sizeId] && <span className="rounded-md bg-lavender-100 px-3 py-1 text-violet-600">Best <b className="tabular-nums">{best[sizeId]}</b> moves</span>}
        <button type="button" onClick={() => reset(sizeId)} className="ml-auto text-xs font-medium text-violet-600 hover:underline">Restart</button>
      </div>

      {lastFact && (
        <div role="status" className="mt-4 rounded-xl border border-mint-200 bg-mint-100/70 px-4 py-2.5 text-sm text-navy-900">
          <span className="mr-1.5">{lastFact.icon}</span>
          <b>{lastFact.label}:</b> <span className="text-navy-700">{lastFact.fact}</span>
        </div>
      )}

      <GlassCard className="mt-4 p-4 sm:p-6">
        <div className={`grid gap-2.5 sm:gap-3 ${size.cols}`}>
          {tiles.map((tile) => {
            const open = flipped.includes(tile.uid) || matched.has(tile.card.id);
            const isMatched = matched.has(tile.card.id);
            return (
              <button key={tile.uid} type="button" onClick={() => flip(tile)} aria-label={open ? tile.card.label : "Hidden space card"}
                className={`flex aspect-square flex-col items-center justify-center rounded-xl border-2 transition-all ${
                  isMatched
                    ? "border-mint-300 bg-mint-100/80"
                    : open
                      ? "border-violet-500 bg-white"
                      : "border-lavender-200/80 bg-[#0e1b35] text-[#e2c860] hover:border-violet-500"
                }`}>
                {open ? (
                  <>
                    <span className="text-3xl sm:text-4xl" aria-hidden>{tile.card.icon}</span>
                    <span className="mt-1 text-xs font-semibold text-navy-900">{tile.card.label}</span>
                  </>
                ) : (
                  <span className="text-xl opacity-80" aria-hidden>✦</span>
                )}
              </button>
            );
          })}
        </div>

        {won && (
          <div className="mt-6 rounded-xl bg-lavender-100 p-5 text-center">
            <h2 className="text-2xl font-bold text-navy-900">Constellation complete! ✨</h2>
            <p className="mt-1 text-sm text-navy-700">Cleared in <b>{moves}</b> moves ({Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}).</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => reset(sizeId)} className="rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">Play again</button>
              <Link to="/quiz" className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white">All games</Link>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

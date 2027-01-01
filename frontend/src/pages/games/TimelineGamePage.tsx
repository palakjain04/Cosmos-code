import { useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { shuffled } from "../../lib/jigsaw";

interface SpaceEvent {
  year: number;
  title: string;
  icon: string;
  detail: string;
}

const EVENTS: SpaceEvent[] = [
  { year: 1930, title: "Pluto discovered", icon: "🔭", detail: "Clyde Tombaugh spotted Pluto on photographic plates at Lowell Observatory." },
  { year: 1932, title: "Radio waves detected from Milky Way", icon: "📻", detail: "Karl Jansky launched radio astronomy by tracing cosmic static to Sagittarius." },
  { year: 1957, title: "Sputnik 1 launches", icon: "🛰️", detail: "The first artificial satellite orbited Earth and inaugurated the Space Age." },
  { year: 1958, title: "Van Allen radiation belts discovered", icon: "🧲", detail: "Explorer 1 detected trapped charged particles encircling Earth." },
  { year: 1961, title: "Yuri Gagarin's first human spaceflight", icon: "🧑‍🚀", detail: "Completed one orbit aboard Vostok 1 on 12 April 1961." },
  { year: 1962, title: "Mariner 2 flies past Venus", icon: "🪐", detail: "The first successful robotic flyby of another planet." },
  { year: 1963, title: "India's first sounding rocket from Thumba", icon: "🇮🇳", detail: "A Nike-Apache rocket launched from Thumba, launching India's space programme." },
  { year: 1965, title: "First spacewalk (Alexei Leonov)", icon: "👨‍🚀", detail: "Leonov floated outside Voskhod 2 for 12 minutes." },
  { year: 1969, title: "Apollo 11 lands on the Moon", icon: "🌕", detail: "Neil Armstrong and Buzz Aldrin walked on the Sea of Tranquility; ISRO was founded the same year." },
  { year: 1971, title: "First Lunar Roving Vehicle (Apollo 15)", icon: "🚙", detail: "Astronauts drove 27.9 km across Hadley–Apennine." },
  { year: 1973, title: "Skylab space station launches", icon: "🏗️", detail: "America's first orbital space station hosted three long-duration crews." },
  { year: 1975, title: "Aryabhata, India's first satellite", icon: "🇮🇳", detail: "Built by ISRO and launched on 19 April 1975." },
  { year: 1976, title: "Viking 1 lands on Mars", icon: "🔴", detail: "Sent back the first long-duration photographs and weather measurements from Mars." },
  { year: 1977, title: "Voyager 1 and 2 launch", icon: "✨", detail: "Embarked on the Grand Tour of the outer planets and into interstellar space." },
  { year: 1981, title: "Space Shuttle Columbia maiden flight", icon: "🚀", detail: "STS-1 ushered in the era of winged, reusable orbital spacecraft." },
  { year: 1984, title: "Rakesh Sharma flies to space", icon: "🇮🇳", detail: "First Indian citizen in space aboard Soyuz T-11." },
  { year: 1989, title: "Voyager 2 flies past Neptune", icon: "🔵", detail: "Still the only spacecraft ever to visit the ice giant Neptune." },
  { year: 1990, title: "Hubble Space Telescope launches", icon: "🔭", detail: "Transformed astronomy from low Earth orbit." },
  { year: 1995, title: "51 Pegasi b exoplanet discovered", icon: "🌍", detail: "First planet confirmed orbiting a Sun-like star." },
  { year: 1997, title: "Sojourner rover rolls onto Mars", icon: "🤖", detail: "Delivered by Mars Pathfinder as the first wheeled rover on another planet." },
  { year: 1998, title: "First ISS module (Zarya) launches", icon: "🛰️", detail: "Began orbital assembly of the International Space Station." },
  { year: 2005, title: "Huygens lands on Titan", icon: "🟠", detail: "First landing on a moon in the outer solar system." },
  { year: 2008, title: "Chandrayaan-1 launches to the Moon", icon: "🇮🇳", detail: "India's first lunar probe helped confirm water molecules on the Moon." },
  { year: 2012, title: "Curiosity rover lands in Gale Crater", icon: "🔴", detail: "Lowered onto Mars by a rocket-powered sky crane." },
  { year: 2014, title: "Mangalyaan reaches Mars orbit", icon: "🇮🇳", detail: "India became the first nation to enter Mars orbit on its first attempt." },
  { year: 2015, title: "New Horizons flies past Pluto", icon: "💜", detail: "Revealed Pluto's nitrogen-ice heart and towering water-ice mountains." },
  { year: 2016, title: "Juno enters orbit around Jupiter", icon: "🪐", detail: "Peered deep beneath Jupiter's swirling cloud bands." },
  { year: 2019, title: "First image of a black hole (M87*)", icon: "⚫", detail: "Captured by the global Event Horizon Telescope array." },
  { year: 2021, title: "James Webb Space Telescope launches", icon: "✨", detail: "Unfolded its 6.5-metre golden infrared mirror en route to L2." },
  { year: 2022, title: "DART deflects asteroid Dimorphos", icon: "💥", detail: "Humanity's first successful planetary-defence kinetic impact test." },
  { year: 2023, title: "Chandrayaan-3 lands near lunar south pole", icon: "🇮🇳", detail: "Vikram and Pragyan achieved the first soft landing near the Moon's south pole." },
  { year: 2024, title: "Aditya-L1 enters Sun–Earth L1 orbit", icon: "☀️", detail: "India's dedicated solar observatory began continuous monitoring of the Sun." },
];

const BEST_KEY = "cosmos.timeline.best";
function loadBest(): number {
  try {
    const n = Number(localStorage.getItem(BEST_KEY) ?? 0);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch { return 0; }
}
function saveBest(n: number) {
  try { localStorage.setItem(BEST_KEY, String(n)); } catch { /* ignore */ }
}

const TARGET_SCORE = 10;

export function TimelineGamePage() {
  const [deck, setDeck] = useState<SpaceEvent[]>(() => shuffled(EVENTS));
  const [placed, setPlaced] = useState<SpaceEvent[]>(() => [deck[0]]);
  const [cursor, setCursor] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(loadBest);
  const [feedback, setFeedback] = useState<{ ok: boolean; event: SpaceEvent } | null>(null);

  const current = cursor < deck.length ? deck[cursor] : null;
  const won = score >= TARGET_SCORE;
  const lost = lives <= 0;
  const finished = won || lost || !current;

  const restart = () => {
    const nextDeck = shuffled(EVENTS);
    setDeck(nextDeck);
    setPlaced([nextDeck[0]]);
    setCursor(1);
    setLives(3);
    setScore(0);
    setFeedback(null);
  };

  const placeAt = (slotIdx: number) => {
    if (!current || finished) return;
    const prevYear = slotIdx > 0 ? placed[slotIdx - 1].year : -Infinity;
    const nextYear = slotIdx < placed.length ? placed[slotIdx].year : Infinity;
    const ok = current.year >= prevYear && current.year <= nextYear;

    const merged = [...placed, current].sort((a, b) => a.year - b.year);
    setPlaced(merged);
    setFeedback({ ok, event: current });
    setCursor((c) => c + 1);

    if (ok) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore > best) {
        setBest(nextScore);
        saveBest(nextScore);
      }
    } else {
      setLives((l) => l - 1);
    }
  };

  return (
    <div className="container-cosmos max-w-3xl py-10">
      <CosmicCelebration active={won} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <h1 className="mt-1 text-3xl font-bold text-navy-900 sm:text-4xl">Timeline Sorter</h1>
      <p className="mt-1 text-sm text-navy-500">Place {TARGET_SCORE} space milestones in chronological order from 1930 to today.</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-navy-700">
        <span className="rounded-md bg-white/70 px-3 py-1.5">Placed <b className="tabular-nums">{score}/{TARGET_SCORE}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1.5">Lives {"❤️".repeat(Math.max(0, lives))}{"🖤".repeat(Math.max(0, 3 - lives))}</span>
        <span className="rounded-md bg-lavender-100 px-3 py-1.5 text-violet-600">Best <b className="tabular-nums">{best}</b></span>
        <button type="button" onClick={restart} className="ml-auto text-xs font-medium text-violet-600 hover:underline">New game</button>
      </div>

      {feedback && (
        <div role="status" className={`mt-4 rounded-xl px-4 py-3 text-sm ${feedback.ok ? "bg-mint-100/80 text-navy-900" : "bg-blush-100/80 text-navy-900"}`}>
          <p className="font-semibold">
            {feedback.ok ? "Spot on! ✨" : "Moved to its true year:"} {feedback.event.title} ({feedback.event.year})
          </p>
          <p className="mt-0.5 text-navy-700">{feedback.event.detail}</p>
        </div>
      )}

      {!finished && current && (
        <GlassCard className="mt-5 border-violet-500/40 p-5 text-center sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">Place this milestone on the timeline</p>
          <p className="mt-2 text-3xl" aria-hidden>{current.icon}</p>
          <h2 className="mt-1 text-xl font-bold text-navy-900 sm:text-2xl">{current.title}</h2>
          <p className="mt-1 text-xs text-navy-500">Choose where it belongs below</p>
        </GlassCard>
      )}

      {finished && (
        <GlassCard className="mt-5 p-6 text-center">
          <p className="text-5xl" aria-hidden>{won ? "🌌" : "⏳"}</p>
          <h2 className="mt-2 text-2xl font-bold text-navy-900">
            {won ? "Master of Space History!" : "Timeline complete"}
          </h2>
          <p className="mt-1 text-sm text-navy-700">You placed <b>{score}</b> milestones in the right chronological slot.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={restart} className="rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">Play again</button>
            <Link to="/timeline" className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white">Explore full 1930→today timeline</Link>
            <Link to="/quiz" className="rounded-md bg-white/80 px-4 py-2 text-sm font-medium text-navy-700 hover:bg-white">All games</Link>
          </div>
        </GlassCard>
      )}

      {/* Growing chronological timeline with clickable insertion slots */}
      <div className="mt-5 space-y-2">
        {!finished && (
          <button type="button" onClick={() => placeAt(0)}
            className="w-full rounded-lg border-2 border-dashed border-lavender-300 bg-white/50 py-2 text-xs font-semibold text-violet-600 transition hover:border-violet-500 hover:bg-lavender-50">
            + Place before {placed[0].year}
          </button>
        )}

        {placed.map((ev, i) => (
          <div key={`${ev.year}-${ev.title}`} className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-lavender-200/80 bg-white/80 px-4 py-3">
              <span className="w-14 shrink-0 font-display text-lg font-bold tabular-nums text-violet-600">{ev.year}</span>
              <span className="text-xl" aria-hidden>{ev.icon}</span>
              <span className="font-medium text-navy-900">{ev.title}</span>
            </div>
            {!finished && (
              <button type="button" onClick={() => placeAt(i + 1)}
                className="w-full rounded-lg border-2 border-dashed border-lavender-300 bg-white/50 py-2 text-xs font-semibold text-violet-600 transition hover:border-violet-500 hover:bg-lavender-50">
                {i + 1 < placed.length ? `+ Place between ${ev.year} and ${placed[i + 1].year}` : `+ Place after ${ev.year}`}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

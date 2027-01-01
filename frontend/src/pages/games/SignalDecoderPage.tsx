import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CosmicCelebration } from "../../components/cosmic/CosmicCelebration";
import { GlassCard } from "../../components/ui/primitives";
import { shuffled } from "../../lib/jigsaw";

interface Transmission {
  phrase: string;
  category: string;
  hint: string;
  fact: string;
}

const TRANSMISSIONS: Transmission[] = [
  { phrase: "CHANDRAYAAN", category: "ISRO Mission", hint: "India's lunar exploration programme.", fact: "Chandrayaan-3 achieved the first soft landing near the Moon's south pole in August 2023." },
  { phrase: "EVENT HORIZON", category: "Deep Space", hint: "The point of no return around a black hole.", fact: "Nothing—not even light—can escape once it crosses a black hole's event horizon." },
  { phrase: "VOYAGER", category: "Deep Space Probe", hint: "Twin 1977 probes now travelling through interstellar space.", fact: "Both Voyagers carry Golden Records with music, greetings, and sounds of Earth." },
  { phrase: "PERSEVERANCE", category: "Mars Rover", hint: "NASA rover collecting rock cores in Jezero Crater.", fact: "Perseverance carried the Ingenuity helicopter and generated oxygen from Martian CO₂." },
  { phrase: "LAGRANGE POINT", category: "Orbital Mechanics", hint: "A gravity sweet spot shared by two orbiting bodies.", fact: "Aditya-L1 sits at Sun–Earth L1 while the James Webb Space Telescope orbits L2." },
  { phrase: "ANDROMEDA", category: "Galaxy", hint: "Our nearest major spiral galaxy neighbour.", fact: "At 2.5 million light-years away, Andromeda is the farthest object easily visible to the naked eye." },
  { phrase: "KARMAN LINE", category: "Space Physics", hint: "The 100 km altitude boundary of outer space.", fact: "Named after aerospace pioneer Theodore von Kármán, who calculated where aerodynamic lift fails." },
  { phrase: "MANGALYAAN", category: "ISRO Mission", hint: "India's first Mars orbiter, launched in 2013.", fact: "Made India the first country to reach Martian orbit on its very first attempt." },
  { phrase: "JAMES WEBB", category: "Space Telescope", hint: "Infrared observatory with 18 gold-coated mirror segments.", fact: "JWST peers through cosmic dust to observe the earliest galaxies formed after the Big Bang." },
  { phrase: "SUPERNOVA", category: "Deep Space", hint: "The cataclysmic explosion of a massive dying star.", fact: "Supernovae forge heavy elements like gold and iron and seed them into future star systems." },
  { phrase: "ENCELADUS", category: "Moon", hint: "Icy moon of Saturn spraying water geysers into space.", fact: "Cassini found organic molecules and signs of hydrothermal vents in Enceladus's plumes." },
  { phrase: "OLYMPUS MONS", category: "Planetary Geology", hint: "The tallest volcano in the entire solar system.", fact: "Located on Mars, Olympus Mons is roughly 21.9 km high and 600 km wide." },
  { phrase: "ADITYA", category: "ISRO Mission", hint: "India's solar observatory at L1, named after the Sun.", fact: "Aditya-L1 studies coronal mass ejections and solar flares that drive space weather." },
  { phrase: "APOLLO ELEVEN", category: "Human Spaceflight", hint: "The July 1969 mission that first landed humans on the Moon.", fact: "Armstrong and Aldrin spent 21.5 hours on the lunar surface and returned 21.5 kg of samples." },
  { phrase: "PULSAR", category: "Deep Space", hint: "A rapidly spinning neutron star sweeping radio beams.", fact: "Jocelyn Bell Burnell discovered the first pulsar in 1967, initially nicknamed 'LGM-1'." },
  { phrase: "GRAVITY ASSIST", category: "Orbital Mechanics", hint: "Slingshotting past a planet to gain or shed speed.", fact: "Voyager 2 used gravity assists at Jupiter, Saturn, and Uranus to reach Neptune in 12 years." },
  { phrase: "SOLAR FLARE", category: "Space Weather", hint: "A sudden magnetic eruption on the Sun's surface.", fact: "Intense X-class flares can disrupt high-frequency radio and GPS signals on Earth." },
  { phrase: "KUIPER BELT", category: "Solar System", hint: "An icy ring of small worlds orbiting beyond Neptune.", fact: "Pluto, Eris, Makemake, and Arrokoth all orbit inside the frigid Kuiper Belt." },
  { phrase: "ASTROSAT", category: "ISRO Mission", hint: "India's first multi-wavelength space astronomy observatory.", fact: "Launched in 2015, AstroSat observes black holes and star clusters across UV and X-ray bands." },
  { phrase: "KESSLER SYNDROME", category: "Space Safety", hint: "A cascading chain reaction of orbital debris collisions.", fact: "Active debris removal and end-of-life deorbiting rules help keep low Earth orbit safe." },
  { phrase: "HUBBLE", category: "Space Telescope", hint: "Iconic 1990 observatory serviced five times by Space Shuttles.", fact: "Hubble's Deep Field image revealed thousands of galaxies in a tiny, seemingly empty patch of sky." },
  { phrase: "NEBULA", category: "Deep Space", hint: "A vast interstellar cloud of gas and cosmic dust.", fact: "Emission nebulae like Orion and Carina glow brightly as newborn stars ionize surrounding hydrogen." },
  { phrase: "EXOPLANET", category: "Deep Space", hint: "A planet orbiting a star outside our solar system.", fact: "Over 5,500 exoplanets have been confirmed—from lava worlds to temperate rocky planets." },
  { phrase: "SPUTNIK", category: "History", hint: "The 1957 silver sphere whose beeps opened the Space Age.", fact: "Sputnik 1 orbited Earth every 96 minutes and was visible to skywatchers around the globe." },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_WRONG = 6;
const STREAK_KEY = "cosmos.decoder.best";

function loadBest(): number {
  try {
    const n = Number(localStorage.getItem(STREAK_KEY) ?? 0);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch { return 0; }
}
function saveBest(n: number) {
  try { localStorage.setItem(STREAK_KEY, String(n)); } catch { /* ignore */ }
}

export function SignalDecoderPage() {
  const [deck, setDeck] = useState<Transmission[]>(() => shuffled(TRANSMISSIONS));
  const [idx, setIdx] = useState(0);
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set());
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(loadBest);

  const item = deck[idx % deck.length];
  const letters = new Set(item.phrase.replace(/[^A-Z]/g, "").split(""));
  const wrong = [...guessed].filter((ch) => !letters.has(ch));
  const won = [...letters].every((ch) => guessed.has(ch));
  const lost = !won && wrong.length >= MAX_WRONG;
  const finished = won || lost;
  const barsLeft = Math.max(0, MAX_WRONG - wrong.length);

  const guess = useCallback((ch: string) => {
    if (finished || guessed.has(ch)) return;
    const next = new Set(guessed).add(ch);
    setGuessed(next);
    const nextWrong = [...next].filter((x) => !letters.has(x)).length;
    const nextWon = [...letters].every((x) => next.has(x));
    if (nextWon) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > best) {
        setBest(nextStreak);
        saveBest(nextStreak);
      }
    } else if (nextWrong >= MAX_WRONG) {
      setStreak(0);
    }
  }, [best, finished, guessed, letters, streak]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[a-zA-Z]$/.test(e.key)) guess(e.key.toUpperCase());
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [guess]);

  const nextPuzzle = () => {
    if (idx + 1 >= deck.length) {
      setDeck(shuffled(TRANSMISSIONS));
      setIdx(0);
    } else {
      setIdx((i) => i + 1);
    }
    setGuessed(new Set());
    setShowHint(false);
  };

  return (
    <div className="container-cosmos max-w-2xl py-10">
      <CosmicCelebration active={won} intensity="full" />

      <p className="eyebrow"><Link to="/quiz" className="hover:underline">Cosmic Lab</Link></p>
      <h1 className="mt-1 text-3xl font-bold text-navy-900 sm:text-4xl">Signal Decoder</h1>
      <p className="mt-1 text-sm text-navy-500">Decode the incoming deep-space transmission before the signal drops out.</p>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-navy-700">
        <span className="rounded-md bg-white/70 px-3 py-1.5">Category: <b>{item.category}</b></span>
        <span className="rounded-md bg-white/70 px-3 py-1.5">Streak: <b className="tabular-nums">{streak}</b></span>
        <span className="rounded-md bg-lavender-100 px-3 py-1.5 text-violet-600">Best: <b className="tabular-nums">{best}</b></span>
        {!finished && !showHint && (
          <button type="button" onClick={() => setShowHint(true)} className="ml-auto text-sm font-medium text-violet-600 hover:underline">
            Show clue
          </button>
        )}
      </div>

      <GlassCard className="mt-5 p-6 sm:p-8">
        {/* Signal strength meter */}
        <div className="flex items-center justify-between gap-4 rounded-xl bg-[#0e1b35] px-4 py-3 text-[#f6f0dc]">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#e2c860]">
            📡 Deep-Space Signal · {barsLeft}/{MAX_WRONG} bars
          </span>
          <div className="flex items-end gap-1.5" aria-hidden>
            {Array.from({ length: MAX_WRONG }, (_, i) => (
              <span
                key={i}
                style={{ height: `${10 + i * 4}px` }}
                className={`w-2 rounded-sm transition-colors ${i < barsLeft ? "bg-[#8fd3c8]" : "bg-white/20"}`}
              />
            ))}
          </div>
        </div>

        {showHint && !finished && (
          <p className="mt-4 rounded-lg border border-blush-200 bg-white/70 px-4 py-2 text-sm text-navy-700">
            <span className="font-semibold text-navy-900">✦ Clue: </span>{item.hint}
          </p>
        )}

        {/* Word slots */}
        <div className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-4">
          {item.phrase.split(" ").map((word, wi) => (
            <div key={wi} className="flex gap-1.5">
              {word.split("").map((ch, ci) => {
                const reveal = guessed.has(ch) || lost;
                return (
                  <span key={ci}
                    className={`grid h-11 w-9 place-items-center rounded-md border-b-2 font-display text-xl font-bold sm:h-12 sm:w-10 sm:text-2xl ${
                      reveal
                        ? guessed.has(ch)
                          ? "border-mint-300 bg-mint-100/80 text-navy-900"
                          : "border-blush-300 bg-blush-100/80 text-navy-900"
                        : "border-lavender-300 bg-white/70 text-transparent"
                    }`}>
                    {reveal ? ch : "_"}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {/* Letter buttons */}
        {!finished ? (
          <div className="mt-8 flex flex-wrap justify-center gap-1.5">
            {ALPHABET.map((ch) => {
              const used = guessed.has(ch);
              const hit = used && letters.has(ch);
              return (
                <button key={ch} type="button" disabled={used} onClick={() => guess(ch)}
                  className={`h-10 w-10 rounded-md border text-sm font-bold transition ${
                    !used
                      ? "border-lavender-200 bg-white/80 text-navy-900 hover:border-violet-500 hover:bg-lavender-50"
                      : hit
                        ? "border-mint-300 bg-mint-200 text-navy-900"
                        : "border-lavender-200/50 bg-lavender-100/50 text-navy-500 opacity-50"
                  }`}>
                  {ch}
                </button>
              );
            })}
          </div>
        ) : (
          <div role="status" className="mt-7 rounded-xl border border-lavender-200 bg-lavender-100/90 p-5">
            <p className="text-sm font-semibold text-violet-600">
              {won ? "Transmission decoded! ✨" : "Signal lost — full transmission revealed"}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-navy-900">{item.phrase}</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-700">{item.fact}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={nextPuzzle} className="rounded-md bg-violet-500 px-5 py-2 text-sm font-medium text-white hover:bg-violet-600">
                Next transmission →
              </button>
              <Link to={`/search?q=${encodeURIComponent(item.phrase.toLowerCase())}`} className="text-sm font-medium text-violet-600 hover:underline">
                Search related papers →
              </Link>
              <Link to="/quiz" className="text-sm font-medium text-navy-500 hover:text-violet-600">All games</Link>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

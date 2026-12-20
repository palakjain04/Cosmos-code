import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { YearBars } from "../components/charts/YearBars";
import { GlassCard, SectionHeader } from "../components/ui/primitives";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services";
import type { MissionSummary } from "../types";

/**
 * Space research timeline, 1930 to today. Milestones are well-established historical events
 * (written by hand, not taken from the corpus). Paper counts come from the COSMOS corpus only.
 */

type Kind = "discovery" | "mission" | "human" | "india";
interface Milestone { year: number; title: string; text: string; kind: Kind; icon: string; mission?: string }

const KINDS: { id: Kind; label: string; dot: string }[] = [
  { id: "discovery", label: "Discoveries", dot: "bg-lavender-300" },
  { id: "mission", label: "Robotic missions", dot: "bg-dusty-300" },
  { id: "human", label: "Human spaceflight", dot: "bg-blush-200" },
  { id: "india", label: "India", dot: "bg-mint-200" },
];

const MILESTONES: Milestone[] = [
  { year: 1930, kind: "discovery", icon: "🔭", title: "Pluto discovered", text: "Clyde Tombaugh finds Pluto on photographic plates at Lowell Observatory." },
  { year: 1932, kind: "discovery", icon: "📻", title: "Radio astronomy begins", text: "Karl Jansky detects radio waves coming from the Milky Way." },
  { year: 1944, kind: "mission", icon: "🚀", title: "First object in space", text: "A V-2 rocket becomes the first human-made object to cross into space." },
  { year: 1957, kind: "mission", icon: "🛰️", title: "Sputnik 1", text: "The Soviet Union launches the first artificial satellite. The space age begins." },
  { year: 1958, kind: "discovery", icon: "🧲", title: "Van Allen belts", text: "Explorer 1 discovers the radiation belts around Earth. NASA is founded the same year.", mission: "Van Allen Probes" },
  { year: 1961, kind: "human", icon: "🧑‍🚀", title: "First human in space", text: "Yuri Gagarin orbits Earth aboard Vostok 1." },
  { year: 1962, kind: "mission", icon: "🪐", title: "First planetary flyby", text: "Mariner 2 flies past Venus, the first successful visit to another planet." },
  { year: 1963, kind: "india", icon: "🇮🇳", title: "India's first rocket", text: "A sounding rocket launches from Thumba, near Thiruvananthapuram." },
  { year: 1965, kind: "mission", icon: "🔴", title: "First close-up of Mars", text: "Mariner 4 sends back the first close-up pictures of another planet." },
  { year: 1969, kind: "human", icon: "🌕", title: "Humans on the Moon", text: "Apollo 11 lands on the Moon. The same year, ISRO is founded in India.", mission: "Apollo" },
  { year: 1975, kind: "india", icon: "🛰️", title: "Aryabhata", text: "India's first satellite is launched." },
  { year: 1976, kind: "mission", icon: "🔴", title: "Viking lands on Mars", text: "Viking 1 sends the first long-lasting pictures from the Martian surface." },
  { year: 1977, kind: "mission", icon: "✨", title: "Voyager 1 and 2 launch", text: "The twin probes go on to visit the outer planets and leave the solar system.", mission: "Voyager" },
  { year: 1981, kind: "human", icon: "🚀", title: "First Space Shuttle flight", text: "Columbia flies the first reusable crewed spacecraft mission." },
  { year: 1990, kind: "mission", icon: "🔭", title: "Hubble Space Telescope", text: "Hubble is launched and changes how we see the universe.", mission: "Hubble Space Telescope" },
  { year: 1995, kind: "discovery", icon: "🌍", title: "First exoplanet around a Sun-like star", text: "51 Pegasi b is discovered orbiting a star much like our Sun." },
  { year: 1997, kind: "mission", icon: "🪐", title: "Cassini–Huygens launches", text: "The mission later spends 13 years studying Saturn and lands a probe on Titan.", mission: "Cassini-Huygens" },
  { year: 1998, kind: "human", icon: "🏗️", title: "International Space Station", text: "The first module, Zarya, is launched.", mission: "International Space Station" },
  { year: 2008, kind: "india", icon: "🌕", title: "Chandrayaan-1", text: "India's first Moon mission; it finds evidence of water on the Moon.", mission: "Chandrayaan" },
  { year: 2012, kind: "mission", icon: "🔴", title: "Curiosity lands on Mars", text: "NASA's rover begins exploring Gale Crater.", mission: "Mars Science Laboratory / Curiosity" },
  { year: 2014, kind: "india", icon: "🔴", title: "Mangalyaan reaches Mars", text: "India's Mars Orbiter Mission succeeds on its first attempt." },
  { year: 2014, kind: "mission", icon: "☄️", title: "Landing on a comet", text: "Rosetta's Philae lander touches down on comet 67P.", mission: "Rosetta" },
  { year: 2015, kind: "mission", icon: "💜", title: "Pluto up close", text: "New Horizons flies past Pluto.", mission: "New Horizons" },
  { year: 2015, kind: "discovery", icon: "🌊", title: "Gravitational waves", text: "LIGO detects ripples in spacetime from two merging black holes (announced 2016)." },
  { year: 2016, kind: "mission", icon: "🟠", title: "Juno at Jupiter", text: "Juno enters orbit around Jupiter.", mission: "Juno" },
  { year: 2019, kind: "discovery", icon: "⚫", title: "First image of a black hole", text: "The Event Horizon Telescope shows the black hole in galaxy M87." },
  { year: 2019, kind: "mission", icon: "🌑", title: "Far side of the Moon", text: "China's Chang'e 4 makes the first landing on the Moon's far side.", mission: "Chang'e" },
  { year: 2020, kind: "mission", icon: "🪨", title: "Asteroid samples return", text: "Hayabusa2 brings samples of asteroid Ryugu back to Earth.", mission: "Hayabusa2" },
  { year: 2021, kind: "mission", icon: "🔴", title: "Perseverance lands", text: "The rover starts collecting Mars samples in Jezero Crater.", mission: "Mars 2020 / Perseverance" },
  { year: 2021, kind: "mission", icon: "✨", title: "James Webb Space Telescope", text: "Webb launches on 25 December and begins science in 2022.", mission: "James Webb Space Telescope" },
  { year: 2022, kind: "mission", icon: "💥", title: "DART hits an asteroid", text: "The first test of moving an asteroid by impact succeeds.", mission: "DART" },
  { year: 2022, kind: "human", icon: "🌕", title: "Artemis I", text: "An uncrewed Orion spacecraft flies around the Moon.", mission: "Artemis" },
  { year: 2023, kind: "india", icon: "🌕", title: "Chandrayaan-3 lands", text: "India becomes the first country to land near the Moon's south pole.", mission: "Chandrayaan" },
  { year: 2023, kind: "mission", icon: "🪨", title: "OSIRIS-REx sample return", text: "Samples from asteroid Bennu land in Utah.", mission: "OSIRIS-REx" },
  { year: 2024, kind: "india", icon: "☀️", title: "Aditya-L1 arrives", text: "India's solar observatory reaches its orbit around the Sun–Earth L1 point." },
];

const decadeOf = (y: number) => Math.floor(y / 10) * 10;

function MilestoneCard({ m, mission }: { m: Milestone; mission?: MissionSummary }) {
  const k = KINDS.find((x) => x.id === m.kind)!;
  return (
    <GlassCard className="p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/80 text-xl">{m.icon}</span>
        <div className="min-w-0">
          <p className="text-xs text-navy-500"><span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${k.dot}`} />{k.label}</p>
          <h3 className="font-semibold text-navy-900">{m.title}</h3>
          <p className="mt-1 text-sm text-navy-700">{m.text}</p>
          {mission && mission.paper_count > 0 && (
            <Link to={`/missions/${mission.id}`} className="mt-2 inline-block text-sm font-medium text-violet-600 hover:underline">
              {mission.paper_count.toLocaleString()} {mission.paper_count === 1 ? "paper" : "papers"} on {mission.name} in COSMOS →
            </Link>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export function TimelinePage() {
  const [shown, setShown] = useState<Set<Kind>>(new Set(KINDS.map((k) => k.id)));
  const missions = useAsync(() => api.getMissions(), []);
  const trends = useAsync(() => api.getTrends(3), []);
  const byName = useMemo(() => new Map((missions.status === "ready" ? missions.data : []).map((m) => [m.name, m])), [missions]);

  const items = MILESTONES.filter((m) => shown.has(m.kind));
  const decades = [...new Set(items.map((m) => decadeOf(m.year)))];
  const toggle = (k: Kind) => setShown((s) => {
    const n = new Set(s);
    if (n.has(k) && n.size > 1) n.delete(k); else n.add(k);
    return n;
  });

  return (
    <div className="container-cosmos py-10">
      <header className="rounded-[2rem] bg-gradient-to-br from-lavender-100 via-white/70 to-dusty-100 p-8">
        <p className="eyebrow">1930 → today</p>
        <h1 className="mt-2 text-3xl font-semibold text-navy-900 sm:text-4xl">Space research timeline</h1>
        <p className="mt-3 max-w-2xl text-navy-700">
          The big moments in space science, from the discovery of Pluto to today's missions. Where COSMOS has papers about a mission, you can jump straight to them.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button key={k.id} onClick={() => toggle(k.id)} aria-pressed={shown.has(k.id)}
              className={`rounded-full px-4 py-1.5 text-sm transition ${shown.has(k.id) ? "bg-white text-navy-900 shadow-sm" : "bg-white/40 text-navy-500"}`}>
              <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full ${k.dot}`} />{k.label}
            </button>
          ))}
        </div>
        <nav aria-label="Jump to decade" className="mt-4 flex flex-wrap gap-1.5 text-sm">
          {decades.map((d) => <a key={d} href={`#d${d}`} className="rounded-full bg-white/60 px-3 py-1 text-navy-700 hover:bg-white">{d}s</a>)}
        </nav>
      </header>

      <ol className="relative mt-10 border-l-2 border-lavender-200 pl-6 sm:ml-24 sm:pl-8">
        {decades.map((d) => (
          <li key={d} id={`d${d}`} className="scroll-mt-24 pb-8">
            <h2 className="-ml-[2.1rem] mb-4 flex items-center gap-3 text-xl font-semibold text-navy-900 sm:-ml-[8.6rem]">
              <span className="hidden w-24 text-right text-violet-600 sm:inline">{d}s</span>
              <span className="h-4 w-4 rounded-full border-4 border-white bg-violet-500 shadow" />
              <span className="sm:hidden">{d}s</span>
            </h2>
            <ul className="space-y-3">
              {items.filter((m) => decadeOf(m.year) === d).map((m) => (
                <li key={`${m.year}-${m.title}`} className="relative">
                  <span className="absolute -left-[2.05rem] top-5 text-xs font-medium tabular-nums text-navy-500 sm:-left-[5.5rem]">{m.year}</span>
                  <MilestoneCard m={m} mission={m.mission ? byName.get(m.mission) : undefined} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <section className="mt-6">
        <SectionHeader eyebrow="In COSMOS" title="Papers per year in this corpus"
          description="How many papers COSMOS holds for each publication year. The corpus currently covers recent years; older years will appear as the archive grows." />
        <GlassCard className="p-5">
          {trends.status === "ready" ? <YearBars data={trends.data.totals} /> : <p className="text-sm text-navy-500">Loading…</p>}
        </GlassCard>
      </section>
      <p className="mt-6 text-xs text-navy-500">Milestones are well-known historical events, written for this page. Paper counts come only from the COSMOS corpus.</p>
    </div>
  );
}

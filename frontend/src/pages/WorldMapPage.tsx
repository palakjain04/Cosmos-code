import { geoEqualEarth, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { YearBars } from "../components/charts/YearBars";
import { AsyncView, GlassCard, SectionHeader } from "../components/ui/primitives";
import { useAsync } from "../hooks/useAsync";
import { api } from "../services";
import type { CountrySummary } from "../types";

/**
 * World map of space research. A country's count is the number of COSMOS papers whose author
 * affiliation is in that country (affiliation metadata only, never guessed).
 */

type Props = { name: string };
const topo = world as unknown as Topology<{ countries: GeometryCollection<Props> }>;
const SHAPES = (feature(topo, topo.objects.countries) as FeatureCollection<Geometry, Props>).features
  .filter((f) => f.properties.name !== "Antarctica");

/** COSMOS country name -> map name, where they differ. */
const ALIAS: Record<string, string> = {
  "United States": "United States of America",
  "Czech Republic": "Czechia",
  "North Macedonia": "Macedonia",
  "Bosnia and Herzegovina": "Bosnia and Herz.",
  "Dominican Republic": "Dominican Rep.",
  "Democratic Republic of the Congo": "Dem. Rep. Congo",
  "Central African Republic": "Central African Rep.",
  "South Sudan": "S. Sudan",
  "Eswatini": "eSwatini",
};

// Fixed colours so the map reads the same in the day and night themes.
const SCALE = ["#ece8fb", "#d9cff7", "#c2b0f0", "#a68de6", "#8a6bd8", "#6d4fc2"];
const EMPTY = "#cfcdd8";
const W = 960, H = 470;

function colour(n: number, max: number) {
  if (!n) return EMPTY;
  const t = Math.log1p(n) / Math.log1p(max);
  return SCALE[Math.min(SCALE.length - 1, Math.floor(t * SCALE.length))];
}

function CountryPanel({ c }: { c: CountrySummary }) {
  const p = useAsync(() => api.getProfile("country", c.id), [c.id]);
  return (
    <GlassCard className="p-5">
      <p className="eyebrow">Selected country</p>
      <h2 className="mt-1 text-2xl font-semibold text-navy-900">{c.name}</h2>
      <p className="mt-1 text-sm text-navy-700">
        <span className="font-semibold text-navy-900">{c.paper_count.toLocaleString()}</span> papers · {c.organizations.toLocaleString()} organizations
      </p>
      {c.top_topics.length > 0 && (
        <p className="mt-3 text-sm text-navy-700">Most studied: {c.top_topics.slice(0, 3).join(", ")}</p>
      )}
      <div className="mt-4">
        <AsyncView state={p} loading="Loading years…">
          {(prof) => (prof ? <YearBars data={prof.yearly} /> : null)}
        </AsyncView>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link to={`/countries/${c.id}`} className="rounded-full bg-violet-500 px-4 py-1.5 font-medium text-[#ffffff] hover:bg-violet-600">Open country page</Link>
        <Link to={`/papers?${new URLSearchParams({ country: c.name })}`} className="rounded-full bg-white/70 px-4 py-1.5 text-navy-700 hover:bg-white">See papers</Link>
      </div>
    </GlassCard>
  );
}

function MapView({ countries }: { countries: CountrySummary[] }) {
  const [hover, setHover] = useState<{ name: string; n: number; x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<CountrySummary | null>(
    () => [...countries].sort((a, b) => b.paper_count - a.paper_count)[0] ?? null);

  const byMapName = useMemo(() => new Map(countries.map((c) => [ALIAS[c.name] ?? c.name, c])), [countries]);
  const max = Math.max(1, ...countries.map((c) => c.paper_count));
  const path = useMemo(() => geoPath(geoEqualEarth().fitSize([W, H], { type: "FeatureCollection", features: SHAPES })), []);
  const mapNames = useMemo(() => new Set(SHAPES.map((f) => f.properties.name)), []);
  const offMap = countries.filter((c) => !mapNames.has(ALIAS[c.name] ?? c.name)).sort((a, b) => b.paper_count - a.paper_count);
  const top = [...countries].sort((a, b) => b.paper_count - a.paper_count).slice(0, 10);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div>
        <GlassCard className="relative overflow-hidden p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="World map of space research papers by country"
            onMouseLeave={() => setHover(null)}>
            {SHAPES.map((f: Feature<Geometry, Props>, i) => {
              const c = byMapName.get(f.properties.name);
              const isSel = selected && c && c.id === selected.id;
              return (
                <path key={i} d={path(f) ?? ""} fill={colour(c?.paper_count ?? 0, max)}
                  stroke={isSel ? "#3b2a7a" : "#ffffff"} strokeWidth={isSel ? 1.6 : 0.5}
                  className={c ? "cursor-pointer transition-opacity hover:opacity-80" : ""}
                  onMouseMove={(e) => {
                    const box = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                    setHover({ name: c?.name ?? f.properties.name, n: c?.paper_count ?? 0, x: e.clientX - box.left, y: e.clientY - box.top });
                  }}
                  onClick={() => c && setSelected(c)} />
              );
            })}
          </svg>
          {hover && (
            <div className="pointer-events-none absolute rounded-xl bg-[#1f1840] px-3 py-1.5 text-xs text-[#ffffff] shadow-lg"
              style={{ left: hover.x + 16, top: hover.y + 8 }}>
              <span className="font-semibold">{hover.name}</span>: {hover.n ? `${hover.n.toLocaleString()} papers` : "no papers in COSMOS"}
            </div>
          )}
          <div className="mt-2 flex items-center gap-2 px-2 text-xs text-navy-500">
            <span>Fewer</span>
            {SCALE.map((c) => <span key={c} className="h-3 w-6 rounded-sm" style={{ background: c }} />)}
            <span>More papers</span>
            <span className="ml-3 h-3 w-6 rounded-sm" style={{ background: EMPTY }} /><span>None</span>
          </div>
        </GlassCard>
        {offMap.length > 0 && (
          <p className="mt-3 text-sm text-navy-700">
            Too small to show on the map:{" "}
            {offMap.map((c, i) => (
              <span key={c.id}>{i > 0 && ", "}<button className="text-violet-600 hover:underline" onClick={() => setSelected(c)}>{c.name}</button> ({c.paper_count})</span>
            ))}
          </p>
        )}
      </div>
      <div className="space-y-6">
        {selected && <CountryPanel key={selected.id} c={selected} />}
        <GlassCard className="p-5">
          <h3 className="font-semibold text-navy-900">Top 10 countries</h3>
          <ol className="mt-3 space-y-1.5 text-sm">
            {top.map((c, i) => (
              <li key={c.id}>
                <button onClick={() => setSelected(c)} className="flex w-full items-center gap-2 text-left hover:text-violet-600">
                  <span className="w-5 text-navy-500 tabular-nums">{i + 1}</span>
                  <span className="flex-1 text-navy-900">{c.name}</span>
                  <span className="tabular-nums text-navy-700">{c.paper_count.toLocaleString()}</span>
                </button>
              </li>
            ))}
          </ol>
        </GlassCard>
      </div>
    </div>
  );
}

export function WorldMapPage() {
  const s = useAsync(() => api.getCountries(), []);
  return (
    <div className="container-cosmos py-10">
      <SectionHeader eyebrow="World map" title="Where space research comes from"
        description="Each country is shaded by how many COSMOS papers have an author affiliated there. Hover to see the number, click to see that country's research over the years." />
      <AsyncView state={s} loading="Drawing the map…">{(cs) => <MapView countries={cs} />}</AsyncView>
      <p className="mt-6 text-xs text-navy-500">Countries come only from author affiliations in the paper records. Counts are for this corpus, not all research ever published.</p>
    </div>
  );
}

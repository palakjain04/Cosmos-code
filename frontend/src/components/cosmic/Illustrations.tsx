/** Small hand-drawn space illustrations, one per research domain. Pure SVG coloured from the
 *  palette variables, so they follow the day/night theme. Decorative: hidden from screen readers. */
import type { ReactNode } from "react";

const c = (name: string, a = 1) => `rgb(var(--c-${name}) / ${a})`;
const S = { stroke: c("navy-700", 0.55), strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Frame({ children, className = "", bg = "lavender-100" }: { children: ReactNode; className?: string; bg?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <circle cx="32" cy="32" r="30" style={{ fill: c(bg, 0.9) }} />
      <circle cx="14" cy="15" r="1" style={{ fill: c("violet-500", 0.5) }} />
      <circle cx="51" cy="12" r="1.3" style={{ fill: c("violet-500", 0.4) }} />
      <circle cx="54" cy="44" r="0.9" style={{ fill: c("violet-500", 0.5) }} />
      {children}
    </svg>
  );
}

const Rocket = (p: { className?: string }) => (
  <Frame {...p} bg="blush-100">
    <path d="M32 10c7 6 9 15 7 26H25c-2-11 0-20 7-26z" style={{ fill: c("white") }} {...S} />
    <circle cx="32" cy="24" r="3.6" style={{ fill: c("dusty-200") }} {...S} />
    <path d="M25 30l-6 8 7-1M39 30l6 8-7-1" style={{ fill: c("lavender-300") }} {...S} />
    <path d="M28 37c0 6 2 9 4 12 2-3 4-6 4-12" style={{ fill: c("blush-300") }} stroke="none" />
    <path d="M30 37c0 4 1 6 2 8 1-2 2-4 2-8" style={{ fill: "#ffe2b8" }} />
  </Frame>
);

const Satellite = (p: { className?: string }) => (
  <Frame {...p} bg="dusty-100">
    <g transform="rotate(-25 32 32)">
      <rect x="26" y="26" width="12" height="12" rx="2" style={{ fill: c("white") }} {...S} />
      <rect x="8" y="28" width="15" height="8" rx="1" style={{ fill: c("dusty-300") }} {...S} />
      <rect x="41" y="28" width="15" height="8" rx="1" style={{ fill: c("dusty-300") }} {...S} />
      <path d="M23 32h3M38 32h3M32 26v-5" {...S} fill="none" />
      <circle cx="32" cy="19" r="2.4" style={{ fill: c("blush-200") }} {...S} />
    </g>
    <path d="M44 44c3 2 5 5 5 8M47 41c4 3 7 7 7 11" style={{ stroke: c("violet-500", 0.6) }} strokeWidth="1.4" fill="none" strokeLinecap="round" />
  </Frame>
);

const Planet = (p: { className?: string }) => (
  <Frame {...p} bg="lavender-100">
    <circle cx="32" cy="32" r="13" style={{ fill: c("blush-200") }} {...S} />
    <path d="M21 28c7 3 15 3 22 0M20 35c8 3 17 3 24 0" style={{ stroke: c("white", 0.7) }} strokeWidth="2" fill="none" />
    <ellipse cx="32" cy="33" rx="24" ry="6" transform="rotate(-15 32 33)" fill="none" style={{ stroke: c("violet-500", 0.7) }} strokeWidth="2" />
    <circle cx="50" cy="18" r="3" style={{ fill: c("mint-300") }} />
  </Frame>
);

const Rover = (p: { className?: string }) => (
  <Frame {...p} bg="mint-100">
    <path d="M10 46c8-3 14-2 22-1s15 2 22-1v8H10z" style={{ fill: c("blush-200", 0.8) }} />
    <rect x="18" y="30" width="26" height="9" rx="2" style={{ fill: c("white") }} {...S} />
    <path d="M38 30v-7l6-3" {...S} fill="none" />
    <rect x="42" y="17" width="7" height="5" rx="1" style={{ fill: c("dusty-200") }} {...S} />
    <path d="M22 30l3-5h10l2 5" style={{ fill: c("dusty-300") }} {...S} />
    {[21, 31, 41].map((x) => <circle key={x} cx={x} cy="43" r="3.6" style={{ fill: c("lavender-300") }} {...S} />)}
  </Frame>
);

const Sun = (p: { className?: string }) => (
  <Frame {...p} bg="blush-100">
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <path key={i} d={`M${32 + Math.cos(a) * 15} ${32 + Math.sin(a) * 15}L${32 + Math.cos(a) * 21} ${32 + Math.sin(a) * 21}`}
        style={{ stroke: "#f2b880" }} strokeWidth="2.2" strokeLinecap="round" />;
    })}
    <circle cx="32" cy="32" r="11" style={{ fill: "#ffd9a8" }} {...S} />
    <path d="M44 22c6-4 10 0 8 5" style={{ stroke: c("blush-300") }} strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M10 48c6 2 10-1 14 1s8 3 12 1" style={{ stroke: c("mint-300") }} strokeWidth="2" fill="none" strokeLinecap="round" />
  </Frame>
);

const Constellation = (p: { className?: string }) => {
  const pts = [[16, 40], [24, 22], [34, 30], [44, 18], [48, 38], [34, 46]];
  return (
    <Frame {...p} bg="lavender-100">
      <path d={`M${pts.map((q) => q.join(" ")).join("L")}Z`} fill="none" style={{ stroke: c("violet-500", 0.55) }} strokeWidth="1.3" strokeDasharray="2 2" />
      <path d="M24 22L34 46M34 30L48 38" fill="none" style={{ stroke: c("violet-500", 0.4) }} strokeWidth="1.1" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 3 : 2.3} style={{ fill: i % 3 ? c("white") : c("mint-300") }} {...S} strokeWidth={1.2} />)}
    </Frame>
  );
};

const Antenna = (p: { className?: string }) => (
  <Frame {...p} bg="dusty-100">
    <path d="M14 30a18 18 0 0 0 26 16z" style={{ fill: c("white") }} {...S} />
    <path d="M27 38l10-10M37 28l2-2" {...S} fill="none" />
    <path d="M30 47l-4 8h14l-4-8" style={{ fill: c("dusty-300") }} {...S} />
    {[6, 11, 16].map((r) => <path key={r} d={`M${41 + r * 0.5} ${23 - r * 0.6}a${r} ${r} 0 0 1 ${r * 0.6} ${r * 0.9}`} fill="none" style={{ stroke: c("violet-500", 0.6) }} strokeWidth="1.6" strokeLinecap="round" />)}
  </Frame>
);

const Astronaut = (p: { className?: string }) => (
  <Frame {...p} bg="mint-100">
    <rect x="20" y="36" width="24" height="16" rx="7" style={{ fill: c("white") }} {...S} />
    <circle cx="32" cy="27" r="12" style={{ fill: c("white") }} {...S} />
    <rect x="23" y="21" width="18" height="12" rx="6" style={{ fill: c("dusty-300") }} {...S} />
    <path d="M27 24c2-1 4-1 5 0" style={{ stroke: c("white", 0.8) }} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <rect x="28" y="41" width="8" height="5" rx="1.5" style={{ fill: c("blush-200") }} {...S} />
  </Frame>
);

const Crystal = (p: { className?: string }) => (
  <Frame {...p} bg="lavender-100">
    <path d="M32 12l10 12-10 28-10-28z" style={{ fill: c("lavender-300") }} {...S} />
    <path d="M22 24h20M32 12v40" {...S} fill="none" strokeWidth={1.1} />
    <path d="M44 30l6 7-6 13-6-13z" style={{ fill: c("mint-300") }} {...S} />
    <path d="M18 34l5 6-5 10-5-10z" style={{ fill: c("blush-200") }} {...S} />
  </Frame>
);

const Microbe = (p: { className?: string }) => (
  <Frame {...p} bg="mint-100">
    <circle cx="32" cy="34" r="16" style={{ fill: c("dusty-200") }} {...S} />
    <path d="M18 30c6 4 22 4 28-2" style={{ stroke: c("white", 0.6) }} strokeWidth="2" fill="none" />
    <ellipse cx="28" cy="38" rx="6" ry="4" style={{ fill: c("mint-300") }} {...S} />
    <circle cx="38" cy="31" r="2.6" style={{ fill: c("blush-300") }} />
    <circle cx="36" cy="42" r="1.8" style={{ fill: c("blush-300") }} />
    <path d="M44 16l2-4M48 20l4-2" {...S} fill="none" />
  </Frame>
);

const Telescope = (p: { className?: string }) => (
  <Frame {...p} bg="lavender-100">
    <rect x="16" y="22" width="28" height="9" rx="3" transform="rotate(-25 30 26)" style={{ fill: c("white") }} {...S} />
    <rect x="39" y="13" width="7" height="11" rx="2" transform="rotate(-25 42 18)" style={{ fill: c("lavender-300") }} {...S} />
    <path d="M30 32l-7 18M30 32l7 18M30 32v18" {...S} fill="none" />
    <circle cx="50" cy="44" r="2" style={{ fill: c("violet-500", 0.6) }} />
  </Frame>
);

const BY_DOMAIN: Record<string, (p: { className?: string }) => JSX.Element> = {
  spacecraft: Satellite, propulsion: Rocket, autonomy: Rover, missions: Planet, environment: Sun,
  ai: Constellation, comms: Antenna, human: Astronaut, materials: Crystal, astrobio: Microbe,
};

/** Illustration for a research domain id (falls back to a planet). */
export function DomainArt({ domain, className = "h-12 w-12" }: { domain?: string; className?: string }) {
  const Art = (domain && BY_DOMAIN[domain]) || Planet;
  return <Art className={className} />;
}

export { Telescope };

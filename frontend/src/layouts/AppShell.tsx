import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { CosmicBackground } from "../components/cosmic/CosmicBackground";
import { useAsync } from "../hooks/useAsync";
import { useSkyTheme } from "../hooks/useSkyTheme";
import { api } from "../services";

const NAV = [
  { to: "/", label: "Explore", end: true },
  { to: "/map", label: "Research Map" },
  { to: "/topics", label: "Topics" },
  { to: "/trends", label: "Trends" },
  { to: "/countries", label: "Countries" },
  { to: "/india", label: "India" },
  { to: "/world", label: "World Map" },
  { to: "/timeline", label: "Timeline" },
  { to: "/missions", label: "Missions" },
  { to: "/papers", label: "Papers" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/assistant", label: "Assistant" },
  { to: "/quiz", label: "Cosmic Lab" },
  { to: "/library", label: "Library" },
];

/** A little sky: the sun sets and the moon rises as you switch. Colours are fixed so both themes read the same. */
function SkyToggle() {
  const { mode, night, cycle } = useSkyTheme();
  const label = mode === "auto" ? `Automatic (${night ? "night" : "day"} now)` : night ? "Night sky" : "Day sky";
  const stars: [number, number, number][] = [[14, 8, 1.2], [24, 18, 0.8], [34, 7, 1], [20, 26, 0.7], [40, 22, 0.9], [9, 20, 0.7]];
  return (
    <button type="button" role="switch" aria-checked={night} onClick={cycle} title={`${label}. Click to switch.`}
      aria-label={`Night sky: ${label}. Click to switch.`}
      className="group relative flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b9a6ff]">
      <span aria-hidden className="block h-[1.4rem] w-[2.625rem]">
      <span className={`relative block h-8 w-[3.75rem] origin-top-left scale-[0.7] overflow-hidden rounded-full shadow-[inset_0_1px_4px_rgba(0,0,0,0.25)] transition-colors duration-700 ${night ? "bg-gradient-to-b from-[#120d33] to-[#2b2167]" : "bg-gradient-to-b from-[#9fd3ff] to-[#ffd9c2]"}`}>
        {/* clouds by day */}
        <span className={`absolute transition-all duration-700 ${night ? "translate-y-6 opacity-0" : "opacity-100"}`}>
          <span className="absolute left-[1.9rem] top-[1.15rem] h-2.5 w-5 rounded-full bg-[#ffffff]/90" />
          <span className="absolute left-[2.35rem] top-[0.85rem] h-3 w-3 rounded-full bg-[#ffffff]/90" />
          <span className="absolute left-[2.9rem] top-[0.5rem] h-1.5 w-3 rounded-full bg-[#ffffff]/70" />
        </span>
        {/* stars by night */}
        {stars.map(([x, y, r], i) => (
          <span key={i} className={`absolute rounded-full bg-[#ffffff] transition-all duration-700 ${night ? "opacity-100" : "-translate-y-4 opacity-0"}`}
            style={{ left: x, top: y, width: r * 2, height: r * 2, transitionDelay: night ? `${150 + i * 60}ms` : "0ms" }} />
        ))}
        {/* the sun slides right and becomes the moon */}
        <span className={`absolute top-1 h-6 w-6 rounded-full transition-all duration-700 ease-[cubic-bezier(.6,-0.3,.3,1.3)] ${night
          ? "left-[1.95rem] bg-[#f4f1ff] shadow-[0_0_10px_2px_rgba(220,210,255,0.55)]"
          : "left-1 bg-gradient-to-br from-[#ffe27a] to-[#ffb347] shadow-[0_0_10px_3px_rgba(255,200,90,0.6)]"}`}>
          <span className={`absolute left-1 top-1.5 h-1.5 w-1.5 rounded-full bg-[#cfc7ee] transition-opacity duration-500 ${night ? "opacity-100" : "opacity-0"}`} />
          <span className={`absolute bottom-1.5 right-1.5 h-1 w-1 rounded-full bg-[#cfc7ee] transition-opacity duration-500 ${night ? "opacity-100" : "opacity-0"}`} />
          <span className={`absolute right-1 top-1 h-[0.3rem] w-[0.3rem] rounded-full bg-[#cfc7ee] transition-opacity duration-500 ${night ? "opacity-100" : "opacity-0"}`} />
        </span>
      </span>
      </span>
      {mode === "auto" && (
        <span aria-hidden title="Follows the clock: night from 7 pm to 6 am"
          className="absolute -bottom-1.5 -right-2 rounded-full bg-[#7c5ce0] px-[3px] text-[0.45rem] font-bold uppercase leading-[0.7rem] tracking-wide text-[#ffffff] shadow">auto</span>
      )}
    </button>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-[0.2em] text-navy-900">
      <span aria-hidden className="relative inline-block h-6 w-6">
        <span className="absolute inset-1 rounded-full bg-gradient-to-br from-lavender-300 to-blush-200" />
        <span className="absolute inset-0 rotate-[-20deg] rounded-[50%] border border-violet-500/60 [transform:rotate(-20deg)_scaleY(0.4)]" />
      </span>
      COSMOS
    </Link>
  );
}

export function AppShell() {
  const [open, setOpen] = useState(false);
  const stats = useAsync(() => api.getStats(), []);
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors ${isActive ? "bg-lavender-100 font-semibold text-violet-600" : "text-navy-500 hover:bg-white/70 hover:text-navy-900"}`;

  return (
    <div className="flex min-h-screen flex-col">
      <CosmicBackground />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 glass px-4 py-2">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-white/60 bg-cream/70 backdrop-blur-lg">
        <div className="container-cosmos flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>{n.label}</NavLink>)}
          </nav>
          <div className="flex items-center gap-2">
            <SkyToggle />
            {stats.status === "ready" && stats.data.synthetic && (
              <span title="Synthetic demo records — not real research" className="rounded-full bg-blush-100 px-2.5 py-1 text-xs font-semibold text-navy-700">Demo data</span>
            )}
            <button className="rounded-full p-2 text-navy-700 hover:bg-white/70 xl:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
              <span className="sr-only">Toggle navigation</span>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Primary mobile" className="container-cosmos flex flex-wrap gap-1 pb-3 xl:hidden">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkCls} onClick={() => setOpen(false)}>{n.label}</NavLink>)}
          </nav>
        )}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-24 border-t border-white/60 bg-white/40 py-10 text-sm text-navy-500">
        <div className="container-cosmos flex flex-wrap items-center justify-between gap-4">
          <p><span className="font-display font-semibold tracking-[0.2em] text-navy-700">COSMOS</span> · Explore humanity's knowledge beyond Earth.</p>
          <p>Signals are derived from the corpus and are not validated scientific conclusions.</p>
        </div>
      </footer>
    </div>
  );
}

import { useMemo } from "react";

/** Fixed, decorative backdrop. Day: pastel dawn nebulae. Night (html.night): deep space, with a soft
 *  galactic band, faint distant galaxies and layered star dust. Quiet by design: nothing moves fast. */
export function CosmicBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* nebula glows (both themes, recoloured by the palette) */}
      <div className="absolute -top-40 -left-32 h-[36rem] w-[36rem] animate-drift rounded-full bg-lavender-200/50 blur-3xl dark:bg-lavender-300/20" />
      <div className="absolute top-1/3 -right-40 h-[32rem] w-[32rem] animate-drift rounded-full bg-blush-100/70 blur-3xl [animation-delay:-8s] dark:bg-blush-300/10" />
      <div className="absolute bottom-0 left-1/4 h-[28rem] w-[28rem] animate-drift rounded-full bg-mint-100/60 blur-3xl [animation-delay:-16s] dark:bg-mint-300/[0.07]" />

      {/* night: a soft galactic band across the sky, and two faint distant galaxies */}
      <div className="absolute left-1/2 top-1/2 hidden h-[26rem] w-[160vmax] -translate-x-1/2 -translate-y-1/2 -rotate-[24deg] dark:block">
        <div className="absolute inset-0 rounded-[50%] bg-gradient-to-r from-transparent via-lavender-400/[0.13] to-transparent blur-3xl" />
        <div className="absolute inset-x-[15%] inset-y-[30%] rounded-[50%] bg-gradient-to-r from-transparent via-blush-300/[0.10] to-transparent blur-2xl" />
        <div className="absolute inset-x-[30%] inset-y-[42%] rounded-[50%] bg-gradient-to-r from-transparent via-[rgb(var(--star)/0.08)] to-transparent blur-xl" />
        <StarField count={140} seed={5} tiny />
      </div>
      <Galaxy className="absolute right-[9%] top-[18%] hidden h-24 w-40 rotate-[18deg] dark:block" />
      <Galaxy className="absolute bottom-[14%] left-[7%] hidden h-14 w-24 -rotate-[30deg] opacity-70 dark:block" />

      <StarField count={70} />
      <div className="hidden dark:block"><StarField count={45} seed={17} bright /></div>
    </div>
  );
}

export function StarField({ count = 50, seed = 0, bright = false, tiny = false }: { count?: number; seed?: number; bright?: boolean; tiny?: boolean }) {
  const stars = useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const k = i + seed * 13;
      return { x: (k * 73.13) % 100, y: (k * 41.71 + seed * 7) % 100, s: tiny ? 1 + (k % 2) * 0.5 : (k % 3) + 1, d: (k % 9) * 0.7 };
    }),
    [count, seed, tiny],
  );
  const alpha = bright ? 0.85 : tiny ? 0.55 : 0.45;
  return (
    <div className="absolute inset-0">
      {stars.map((st, i) => (
        <span key={i} className="absolute animate-twinkle rounded-full"
          style={{
            left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${st.d}s`,
            animationDuration: bright ? "6s" : undefined,
            background: `rgb(var(--star) / ${alpha})`,
            boxShadow: bright && st.s > 2 ? "0 0 8px 1px rgb(var(--star) / 0.45)" : undefined,
          }} />
      ))}
    </div>
  );
}

/** A faint spiral galaxy far away: blurred core and arms, no hard edges. */
function Galaxy({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 90" className={className}>
      <defs>
        <radialGradient id="gx-core"><stop offset="0" stopColor="#fff7ea" stopOpacity="0.55" /><stop offset="1" stopColor="#fff7ea" stopOpacity="0" /></radialGradient>
        <radialGradient id="gx-disc"><stop offset="0" style={{ stopColor: "rgb(var(--c-lavender-400))", stopOpacity: 0.35 }} />
          <stop offset="0.6" style={{ stopColor: "rgb(var(--c-blush-300))", stopOpacity: 0.12 }} /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <filter id="gx-blur"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <ellipse cx="80" cy="45" rx="76" ry="30" fill="url(#gx-disc)" />
      <g filter="url(#gx-blur)" fill="none" strokeLinecap="round">
        <path d="M80 45c22-14 46-4 40 10s-40 16-62 4" style={{ stroke: "rgb(var(--c-lavender-400) / 0.35)" }} strokeWidth="5" />
        <path d="M80 45c-22 14-46 4-40-10s40-16 62-4" style={{ stroke: "rgb(var(--c-blush-300) / 0.28)" }} strokeWidth="5" />
      </g>
      <ellipse cx="80" cy="45" rx="16" ry="9" fill="url(#gx-core)" />
    </svg>
  );
}

/** Ringed planet, used in the home-page hero only. */
export function RingedPlanet({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className}>
      <defs>
        <linearGradient id="rp-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "rgb(var(--c-blush-200))" }} />
          <stop offset="1" style={{ stopColor: "rgb(var(--c-lavender-300))" }} />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="62" rx="54" ry="14" fill="none" style={{ stroke: "rgb(var(--c-lavender-300))" }} strokeWidth="3" transform="rotate(-18 60 62)" opacity="0.7" />
      <circle cx="60" cy="60" r="30" fill="url(#rp-body)" />
      <path d="M33 52c12 6 40 6 54 0" style={{ stroke: "rgb(var(--c-white) / 0.45)" }} strokeWidth="3" fill="none" />
      <path d="M31 66c14 5 44 5 58-1" style={{ stroke: "rgb(var(--c-white) / 0.3)" }} strokeWidth="2.5" fill="none" />
      <path d="M8 76 A54 14 -18 0 0 112 44" fill="none" style={{ stroke: "rgb(var(--c-lavender-400))" }} strokeWidth="3" opacity="0.9" />
    </svg>
  );
}

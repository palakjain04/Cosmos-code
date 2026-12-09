import { useMemo } from "react";

/** Fixed, decorative sky. Day: pastel dawn with a soft sun and a drifting planet.
 *  Night (html.night): deep nebulae, a crescent moon, an aurora ribbon, bright stars and shooting stars. */
export function CosmicBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* nebula glows (both themes, recoloured by the palette) */}
      <div className="absolute -top-40 -left-32 h-[36rem] w-[36rem] animate-drift rounded-full bg-lavender-200/50 blur-3xl dark:bg-lavender-300/25" />
      <div className="absolute top-1/3 -right-40 h-[32rem] w-[32rem] animate-drift rounded-full bg-blush-100/70 blur-3xl [animation-delay:-8s] dark:bg-blush-300/15" />
      <div className="absolute bottom-0 left-1/4 h-[28rem] w-[28rem] animate-drift rounded-full bg-mint-100/60 blur-3xl [animation-delay:-16s] dark:bg-mint-300/10" />

      {/* day: sun glow */}
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(255,226,196,0.75),rgba(255,226,196,0)_70%)] dark:hidden" />

      {/* night: aurora ribbon and moon */}
      <div className="absolute inset-x-[-10%] top-[-6rem] hidden h-72 animate-aurora bg-gradient-to-r from-mint-300/0 via-mint-300/25 to-lavender-400/0 blur-2xl dark:block" />
      <div className="absolute inset-x-[-10%] top-[-3rem] hidden h-56 animate-aurora bg-gradient-to-r from-lavender-400/0 via-blush-300/15 to-mint-300/0 blur-3xl [animation-delay:-9s] dark:block" />
      <Moon className="absolute right-[6%] top-24 hidden h-24 w-24 dark:block" />

      <StarField count={70} />
      <div className="hidden dark:block"><StarField count={110} seed={17} bright /></div>

      {/* night: shooting stars */}
      <span className="absolute right-[12%] top-[12%] hidden h-px w-32 animate-shoot bg-gradient-to-l from-white/0 via-[rgb(var(--star))] to-white/0 dark:block" />
      <span className="absolute right-[40%] top-[6%] hidden h-px w-24 animate-shoot bg-gradient-to-l from-white/0 via-[rgb(var(--star))] to-white/0 [animation-delay:-5.5s] [animation-duration:17s] dark:block" />

      {/* a small ringed planet drifting low on the left */}
      <RingedPlanet className="absolute bottom-[8%] left-[3%] hidden h-28 w-28 animate-float opacity-70 lg:block" />
    </div>
  );
}

export function StarField({ count = 50, seed = 0, bright = false }: { count?: number; seed?: number; bright?: boolean }) {
  const stars = useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const k = i + seed * 13;
      return { x: (k * 73.13) % 100, y: (k * 41.71 + seed * 7) % 100, s: (k % 3) + (bright ? 1 : 1), d: (k % 7) * 0.6 };
    }),
    [count, seed, bright],
  );
  return (
    <div className="absolute inset-0">
      {stars.map((st, i) => (
        <span key={i} className="absolute animate-twinkle rounded-full"
          style={{
            left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animationDelay: `${st.d}s`,
            background: `rgb(var(--star) / ${bright ? 0.9 : 0.45})`,
            boxShadow: bright && st.s > 2 ? "0 0 6px 1px rgb(var(--star) / 0.6)" : undefined,
          }} />
      ))}
    </div>
  );
}

export function Moon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <defs>
        <radialGradient id="moon-glow"><stop offset="0.45" stopColor="#fff6e0" stopOpacity="0.35" /><stop offset="1" stopColor="#fff6e0" stopOpacity="0" /></radialGradient>
        <mask id="moon-cut"><rect width="100" height="100" fill="white" /><circle cx="62" cy="40" r="26" fill="black" /></mask>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#moon-glow)" />
      <circle cx="50" cy="50" r="28" fill="#fdf3dc" mask="url(#moon-cut)" />
      <circle cx="38" cy="58" r="3" fill="#ecdcbc" mask="url(#moon-cut)" />
      <circle cx="31" cy="45" r="2" fill="#ecdcbc" mask="url(#moon-cut)" />
    </svg>
  );
}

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
      <path d="M8 76 A54 14 -18 0 0 112 44" fill="none" style={{ stroke: "rgb(var(--c-lavender-400))" }} strokeWidth="3" transform="rotate(0)" opacity="0.9" />
    </svg>
  );
}

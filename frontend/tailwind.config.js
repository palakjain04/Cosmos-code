const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;
const shades = (name, steps) => Object.fromEntries(steps.map((n) => [n, v(`${name}-${n}`)]));

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: ["class", ".night"],
  theme: {
    extend: {
      // Every colour is a CSS variable (see src/index.css), so the night theme swaps the palette in one place.
      colors: {
        white: v("white"),
        cream: v("cream"),
        lavender: shades("lavender", [50, 100, 200, 300, 400]),
        dusty: shades("dusty", [100, 200, 300, 400]),
        blush: shades("blush", [100, 200, 300]),
        mint: shades("mint", [100, 200, 300]),
        violet: shades("violet", [500, 600]),
        navy: shades("navy", [500, 700, 900]),
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', "sans-serif"],
      },
      boxShadow: { glass: "0 8px 32px -12px rgba(77, 72, 140, 0.18)" },
      keyframes: {
        orbit: { to: { transform: "rotate(360deg)" } },
        twinkle: { "0%,100%": { opacity: 0.25 }, "50%": { opacity: 0.9 } },
        rise: { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "none" } },
        drift: { "0%,100%": { transform: "translate(0,0)" }, "50%": { transform: "translate(14px,-18px)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        shoot: { "0%": { transform: "translate(0,0) rotate(-35deg)", opacity: 0 }, "4%": { opacity: 1 },
                 "12%": { transform: "translate(-38vw,26vw) rotate(-35deg)", opacity: 0 }, "100%": { opacity: 0 } },
        aurora: { "0%,100%": { transform: "translateX(-6%) skewY(-4deg)", opacity: 0.55 }, "50%": { transform: "translateX(6%) skewY(3deg)", opacity: 0.85 } },
      },
      animation: {
        orbit: "orbit 18s linear infinite",
        "orbit-fast": "orbit 1.6s linear infinite",
        twinkle: "twinkle 4s ease-in-out infinite",
        rise: "rise .5s ease-out both",
        drift: "drift 24s ease-in-out infinite",
        float: "float 7s ease-in-out infinite",
        shoot: "shoot 11s ease-in infinite",
        aurora: "aurora 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

/** Day / night theme. "auto" follows the visitor's local clock: night from 19:00 to 06:00. */
import { useEffect, useState } from "react";

export type SkyMode = "auto" | "day" | "night";
const KEY = "cosmos.sky";
export const NIGHT_FROM = 19, NIGHT_UNTIL = 6;

export const isNightHour = (d = new Date()) => d.getHours() >= NIGHT_FROM || d.getHours() < NIGHT_UNTIL;

function readMode(): SkyMode {
  try { const v = localStorage.getItem(KEY); if (v === "day" || v === "night") return v; } catch { /* storage unavailable */ }
  return "auto";
}

export function useSkyTheme() {
  const [mode, setMode] = useState<SkyMode>(readMode);
  const [clockNight, setClockNight] = useState(isNightHour);

  useEffect(() => { // re-check the clock every minute, so dusk arrives without a reload
    const t = setInterval(() => setClockNight(isNightHour()), 60_000);
    return () => clearInterval(t);
  }, []);

  const night = mode === "night" || (mode === "auto" && clockNight);
  useEffect(() => { document.documentElement.classList.toggle("night", night); }, [night]);

  const cycle = () => {
    const next: SkyMode = mode === "auto" ? (night ? "day" : "night") : "auto";
    setMode(next);
    try { if (next === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, next); } catch { /* ignore */ }
  };
  return { mode, night, cycle };
}

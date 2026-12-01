"use client";
import { useCallback, useEffect, useState } from "react";

export const MODES = [
  { id: "network", label: "Neural network", color: "#2DD4BF" },
  { id: "tunnel", label: "Warp tunnel", color: "#8B7CF6" },
  { id: "ocean", label: "Particle ocean", color: "#38BDF8" },
  { id: "liquid", label: "Liquid metal", color: "#F472B6" },
  { id: "fairy", label: "Fairy lights", color: "#F5A623" },
  { id: "galaxy", label: "Spiral galaxy", color: "#A78BFA" },
  { id: "gargantua", label: "Gargantua", color: "#F5A623" },
  { id: "off", label: "Off (static)", color: "#8A93A6" },
] as const;

export type ModeId = (typeof MODES)[number]["id"];
const DEFAULT: ModeId = "network";

// Shared between the navbar switcher and the hero background (saved in the browser)
export function useBgMode() {
  const [mode, setModeState] = useState<ModeId>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bg");
      if (saved && MODES.some((m) => m.id === saved)) setModeState(saved as ModeId);
    } catch {}
    setReady(true);
    const on = (e: Event) => setModeState((e as CustomEvent<ModeId>).detail);
    window.addEventListener("bgmode", on);
    return () => window.removeEventListener("bgmode", on);
  }, []);

  const setMode = useCallback((id: ModeId) => {
    try { localStorage.setItem("bg", id); } catch {}
    window.dispatchEvent(new CustomEvent("bgmode", { detail: id }));
  }, []);

  return [mode, setMode, ready] as const;
}
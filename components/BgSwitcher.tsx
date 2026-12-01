"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Ban, Volume2, VolumeX } from "lucide-react";
import { MODES, useBgMode, type ModeId } from "@/lib/useBgMode";

const PREVIEW: Record<ModeId, { bg: string; hint: string }> = {
  network: {
    hint: "Reacts to your cursor",
    bg: "radial-gradient(circle at 28% 30%,#2DD4BF 0 2px,transparent 3px),radial-gradient(circle at 70% 58%,#8B7CF6 0 2px,transparent 3px),radial-gradient(circle at 44% 82%,#F5A623 0 2px,transparent 3px),linear-gradient(135deg,#0d1a22,#10151F)",
  },
  tunnel: {
    hint: "Hold click to warp",
    bg: "repeating-radial-gradient(circle at 50% 50%,rgba(139,124,246,.6) 0 1px,transparent 1px 7px),#0d0f1f",
  },
  ocean: {
    hint: "Click for ripples",
    bg: "repeating-linear-gradient(172deg,rgba(56,189,248,.55) 0 1px,transparent 1px 6px),linear-gradient(#0a1624,#0c1f33)",
  },
  liquid: {
    hint: "Metaballs (GPU heavy)",
    bg: "radial-gradient(circle at 35% 42%,#F472B6,transparent 46%),radial-gradient(circle at 66% 60%,#8B7CF6,transparent 46%),#12101f",
  },
  fairy: {
    hint: "Follows your cursor",
    bg: "radial-gradient(circle at 50% 50%,#FFE9C2 0 2px,rgba(245,166,35,.55) 3px,transparent 15px),radial-gradient(circle at 20% 72%,rgba(45,212,191,.8) 0 1px,transparent 2px),radial-gradient(circle at 80% 28%,rgba(139,124,246,.9) 0 1px,transparent 2px),#14110d",
  },
  galaxy: {
    hint: "Slowly rotating",
    bg: "radial-gradient(circle,#F5A623 0 2px,transparent 3px),conic-gradient(from 20deg,rgba(167,139,250,.75),rgba(45,212,191,.2),rgba(167,139,250,.75)),#0c0a1a",
  },
  gargantua: {
    hint: "Interstellar Black Hole + music",
    bg: "radial-gradient(circle at 50% 50%,#F5A623 0 4px,rgba(0,0,0,0.95) 30%,#000000 100%)",
  },
  off: {
    hint: "Static, fastest",
    bg: "linear-gradient(135deg,#10151F,#1D2432)",
  },
};

// ---------- music (module-level, shared across all instances) ----------
const SOURCES = ["/audio/interstellar.mp3", "/audio/interstellar.mp3"];
let sharedAudio: HTMLAudioElement | null = null;
let sharedMuted = false; // user speaker button eken off kala nam auto-start nokaranna
const listeners = new Set<(on: boolean) => void>();
const emit = (on: boolean) => listeners.forEach((l) => l(on));

const playMusic = async (): Promise<boolean> => {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.loop = true;
    sharedAudio.volume = 0.5;
  }
  const a = sharedAudio;
  const current = a.getAttribute("src");
  const list = current ? [current] : SOURCES; // working src eka thiyenawanam eka witharai

  for (const src of list) {
    if (a.getAttribute("src") !== src) a.src = src;
    try {
      await a.play();
      emit(true);
      return true;
    } catch (err: any) {
      // autoplay blocked / pause() nisa interrupt -> src eka waradi na
      if (err?.name === "NotAllowedError" || err?.name === "AbortError") {
        emit(false);
        return false;
      }
      // file/path waradi -> next source eka try karanna
      a.removeAttribute("src");
      a.load();
    }
  }
  console.error("Audio file not found in /public/audio");
  emit(false);
  return false;
};

const stopMusic = () => {
  sharedAudio?.pause();
  emit(false);
};

export default function BgSwitcher() {
  const [mode, setMode] = useBgMode();
  const [open, setOpen] = useState(false);
  const [music, setMusic] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  const current = MODES.find((m) => m.id === mode)!;
  const idle = mode === "off";

  // every BgSwitcher instance eka shared audio ekka sync wenawa
  useEffect(() => {
    listeners.add(setMusic);
    setMusic(!!sharedAudio && !sharedAudio.paused);
    return () => { listeners.delete(setMusic); };
  }, []);

  // Gargantua = auto play, wena scene = auto stop
  useEffect(() => {
    if (mode !== "gargantua") { stopMusic(); return; }
    sharedMuted = false;
    const evts = ["pointerdown", "keydown", "touchstart"] as const;
    const off = () => evts.forEach((ev) => window.removeEventListener(ev, kick));
    const kick = (e: Event) => {
      if (sharedMuted || (e.target as Element)?.closest?.("[data-music]")) return;
      playMusic().then((ok) => ok && off());
    };
    playMusic().then((ok) => {
      // autoplay blocked -> palaweni click / tap / key ekata start
      if (!ok) evts.forEach((ev) => window.addEventListener(ev, kick));
    });
    return off;
  }, [mode]);

  // ---------- menu behaviour ----------
  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", outside);
    window.addEventListener("keydown", esc);
    const t = setTimeout(() => items.current[MODES.findIndex((m) => m.id === mode)]?.focus(), 30);
    return () => { document.removeEventListener("mousedown", outside); window.removeEventListener("keydown", esc); clearTimeout(t); };
  }, [open, mode]);

  const arrows = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const n = MODES.length;
    items.current[(i + (e.key === "ArrowDown" ? 1 : n - 1)) % n]?.focus();
  };

  return (
    <div className="flex items-center gap-2">
      {/* ---------- music toggle (Gargantua only) ---------- */}
      {mode === "gargantua" && (
        <button
          data-music
          onClick={() => {
            if (music) { sharedMuted = true; stopMusic(); }
            else { sharedMuted = false; playMusic(); }
          }}
          aria-label={music ? "Mute music" : "Play music"}
          aria-pressed={music}
          className="w-8 h-8 grid place-items-center rounded-full border border-signal-line bg-signal-bg text-signal-fog hover:text-signal-teal transition-colors"
        >
          {music ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      )}

      <div ref={box} className="relative">
        {/* ---------- trigger ---------- */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Change 3D background"
          aria-haspopup="menu"
          aria-expanded={open}
          className="group rounded-full p-px bg-gradient-to-r from-signal-teal/50 via-signal-violet/50 to-signal-amber/50 hover:from-signal-teal hover:via-signal-violet hover:to-signal-amber transition-all"
        >
          <span className="flex items-center gap-2 h-8 pl-2 pr-2.5 md:pr-3 rounded-full bg-signal-bg">
            <span className="relative w-5 h-5 grid place-items-center">
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(from 0deg, ${current.color}, transparent 75%)`,
                  WebkitMaskImage: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
                  maskImage: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))",
                  opacity: idle ? 0.35 : 1,
                }}
                animate={idle ? { rotate: 0 } : { rotate: 360 }}
                transition={idle ? { duration: 0 } : { duration: 3, repeat: Infinity, ease: "linear" }}
              />
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: current.color, boxShadow: idle ? "none" : `0 0 8px ${current.color}` }} />
            </span>
            <span className="hidden md:flex flex-col items-start leading-none">
              <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-signal-mist">Scene</span>
              <span className="mt-0.5 text-xs font-medium text-signal-fog">{current.label}</span>
            </span>
            <ChevronDown size={14} className={`hidden md:block text-signal-mist transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
          </span>
        </button>

        {/* ---------- menu ---------- */}
        <AnimatePresence>
          {open && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              style={{ transformOrigin: "top right" }}
              className="fixed inset-x-3 top-[4.25rem] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-80 max-h-[75vh] overflow-y-auto panel rounded-2xl p-2 shadow-2xl shadow-black/50 z-[60]"
            >
              <div className="flex items-center justify-between px-3 pt-2 pb-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal-mist">3D background</span>
                <span className="font-mono text-[10px] text-signal-mist">{MODES.length - 1} scenes</span>
              </div>

              <ul className="space-y-0.5">
                {MODES.map((m, i) => {
                  const active = mode === m.id;
                  return (
                    <li key={m.id}>
                      <button
                        ref={(el) => { items.current[i] = el; }}
                        role="menuitemradio"
                        aria-checked={active}
                        onKeyDown={(e) => arrows(e, i)}
                        onClick={() => {
                          setMode(m.id);
                          if (m.id === "gargantua") { sharedMuted = false; playMusic(); } // user click = autoplay allowed
                          else stopMusic();
                          setOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 p-2 rounded-xl text-left outline-none transition-colors focus-visible:ring-1 focus-visible:ring-signal-teal/60 ${
                          active ? "bg-signal-teal/10" : "hover:bg-signal-line/40"
                        }`}
                      >
                        <span
                          className={`relative w-11 h-11 shrink-0 rounded-lg overflow-hidden grid place-items-center ring-1 ${active ? "ring-signal-teal/60" : "ring-signal-line"}`}
                          style={{ background: PREVIEW[m.id].bg }}
                        >
                          {m.id === "off" && <Ban size={16} className="text-signal-mist" />}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className={`block text-sm font-medium truncate ${active ? "text-signal-teal" : "text-signal-fog"}`}>{m.label}</span>
                          <span className="block font-mono text-[10px] text-signal-mist truncate">{PREVIEW[m.id].hint}</span>
                        </span>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-signal-teal text-signal-bg grid place-items-center shrink-0">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
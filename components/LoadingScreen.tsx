"use client";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const statusLines = [
  "booting kernel",
  "mounting components",
  "connecting pipeline",
  "compiling frontend",
  "syncing data streams",
  "ready",
];

const DURATION = 2200; // ms, total loading time
const SAFETY_TIMEOUT = 4000; // ms, forces exit no matter what

export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [exit, setExit] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setProgress(100);
    setExit(true);
    setTimeout(onDone, 700);
  };

  useEffect(() => {
    const start = performance.now();
    let raf: number;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min((elapsed / DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        finish();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const safety = setTimeout(finish, SAFETY_TIMEOUT);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lineIndex = Math.min(
    Math.floor((progress / 100) * (statusLines.length - 1)),
    statusLines.length - 1
  );

  return (
    <AnimatePresence>
      {!exit && (
        <motion.div
          exit={{ clipPath: "circle(0% at 50% 50%)" }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] bg-signal-bg flex flex-col items-center justify-center overflow-hidden"
        >
          <div className="absolute inset-0 grid-bg opacity-60" />

          <div className="relative w-28 h-28 sm:w-32 sm:h-32">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#1D2432" strokeWidth="2" />
              <circle
                cx="50" cy="50" r="44" fill="none" stroke="#2DD4BF" strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={276.5}
                strokeDashoffset={276.5 - (276.5 * progress) / 100}
                style={{ transition: "stroke-dashoffset 100ms linear" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-mono text-signal-fog text-lg font-medium">
                {Math.floor(progress)}%
              </span>
            </div>
          </div>

          <motion.p
            key={lineIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 font-mono text-xs sm:text-sm text-signal-mist tracking-wide"
          >
            <span className="text-signal-teal">$</span> {statusLines[lineIndex]}
            <span className="inline-block w-1.5 h-3 bg-signal-teal/70 ml-1 align-middle animate-pulseGlow" />
          </motion.p>

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 font-display font-bold text-2xl text-signal-fog tracking-tight"
          >
            Tharidu<span className="text-signal-teal">.</span>dev
          </motion.h1>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
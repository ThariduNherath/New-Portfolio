"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Database, Workflow, Rocket } from "lucide-react";

// source -> transform -> deploy, each step with its real tool logo (served by /api/icon)
const STEPS = [
  { label: "source", tool: "PostgreSQL", Fallback: Database },
  { label: "transform", tool: "Apache Airflow", Fallback: Workflow },
  { label: "deploy", tool: "Docker", Fallback: Rocket },
];

function Logo({ tool, Fallback }: { tool: string; Fallback: typeof Database }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="grid place-items-center w-6 h-6 rounded-full bg-[#0A0E14] ring-1 ring-signal-line shrink-0">
      {failed ? (
        <Fallback size={13} className="text-signal-teal" />
      ) : (
        <img src={`/api/icon?name=${encodeURIComponent(tool)}`} alt="" width={14} height={14} onError={() => setFailed(true)} />
      )}
    </span>
  );
}

function Arrow() {
  return (
    <svg className="w-7 h-4 text-signal-teal/60 shrink-0" viewBox="0 0 32 16" aria-hidden>
      <line x1="0" y1="8" x2="26" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" className="animate-flow" />
      <path d="M22 3 L28 8 L22 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default function PipelineTag() {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-center md:justify-start gap-x-1.5 gap-y-2">
      {STEPS.map((s, i) => (
        <div key={s.label} className="flex items-center gap-1.5">
          <motion.span
            title={s.tool}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.12 }}
            whileHover={{ y: -2 }}
            className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-signal-panel/70 backdrop-blur border border-signal-line hover:border-signal-teal/50 font-mono text-xs sm:text-sm text-signal-teal transition-colors"
          >
            <Logo tool={s.tool} Fallback={s.Fallback} />
            {s.label}
          </motion.span>
          {i < STEPS.length - 1 && <Arrow />}
        </div>
      ))}
    </div>
  );
}
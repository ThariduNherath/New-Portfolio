"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { useBgMode } from "@/lib/useBgMode";

// Each effect loads only when it is selected (three.js scenes are heavy)
const SCENES: Record<string, ComponentType> = {
  network: dynamic(() => import("./NodeGraph"), { ssr: false }),
  tunnel: dynamic(() => import("./Node3"), { ssr: false }),
  ocean: dynamic(() => import("./Node4"), { ssr: false }),
  liquid: dynamic(() => import("./Node5"), { ssr: false }),
  fairy: dynamic(() => import("./Node6"), { ssr: false }),
  galaxy: dynamic(() => import("./Node2"), { ssr: false }),
  gargantua: dynamic(() => import("./Gargantua"), { ssr: false }),
};

export default function BackgroundScene() {
  const [mode, , ready] = useBgMode();
  const Scene = SCENES[mode];
  if (!ready || !Scene) return null;
  return (
    <motion.div key={mode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="absolute inset-0">
      <Scene />
    </motion.div>
  );
}
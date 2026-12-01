"use client";
import { motion } from "framer-motion";
import { GraduationCap, Code2, Database, Sparkles } from "lucide-react";
import { SectionHeading } from "./Skills";
import { DEFAULT_ABOUT } from "@/lib/defaults";
import { useSetting } from "@/lib/useSetting";

const ICONS = [Code2, Database, GraduationCap, Sparkles];

export default function About() {
  const a = useSetting("about", DEFAULT_ABOUT);

  return (
    <section id="about" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10 grid md:grid-cols-[0.9fr_1.1fr] gap-10 md:gap-14 items-start">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <SectionHeading eyebrow="About Me" title="Who I am" />
          <p className="mt-6 text-signal-mist leading-relaxed text-sm sm:text-base">{a.bio1}</p>
          <p className="mt-4 text-signal-mist leading-relaxed text-sm sm:text-base">{a.bio2}</p>
          <a
            href="#contact"
            className="inline-block mt-7 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-6 py-3 rounded hover:bg-signal-teal/90 transition-colors"
          >
            Let's work together
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="grid grid-cols-2 gap-4 sm:gap-5"
        >
          {a.stats.map((s, i) => {
            const Icon = ICONS[i % 4];
            return (
              <div key={s.label + i} className="panel rounded-xl p-5 sm:p-6 hover:border-signal-teal/40 transition-colors">
                <Icon className="text-signal-teal mb-3" size={22} />
                <p className="font-display font-bold text-2xl sm:text-3xl text-signal-fog">{s.value}</p>
                <p className="text-xs sm:text-sm text-signal-mist mt-1">{s.label}</p>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
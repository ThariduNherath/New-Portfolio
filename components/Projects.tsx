"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Github, Folder, X, ArrowRight, Loader2 } from "lucide-react";
import { SectionHeading } from "./Skills";

// Database schema (Postgres SQL "desc" column) ekata galapena Type Interface eka
type Project = {
  id: number;
  title: string;
  img: string;
  tag: string;
  desc?: string;       // Postgres SQL column: "desc"
  short_desc?: string; // Fallback
  full_desc: string;
  stack: string[];
  features: string[];
  status: "Live" | "Completed";
  live_url: string;
  code_url: string;
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Project | null>(null);

  // Backend API eken dynamic data fetch kireema
  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects");
        if (res.ok) {
          const data = await res.json();
          setProjects(data);
        }
      } catch (error) {
        console.error("Failed to load projects:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  return (
    <section id="projects" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <SectionHeading eyebrow="Selected Work" title="Projects" />

        {loading ? (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 text-signal-mist">
            <Loader2 className="animate-spin text-signal-teal" size={32} />
            <p className="font-mono text-sm">Projects load hot ahet...</p>
          </div>
        ) : (
          <div className="mt-12 md:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.3, ease: "easeOut" } }}
                onClick={() => {
                  setSelected(p);
                  fetch("/api/track", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ type: "project_click", ref: p.title }),
                  }).catch(() => {});
                }}
                className="relative z-0 hover:z-10 isolate transform-gpu group panel rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-signal-teal/50 hover:shadow-xl hover:shadow-black/30 transition-[border-color,box-shadow] duration-300"
              >
                <ProjectImage src={p.img} title={p.title} overlay />

                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs text-signal-amber uppercase tracking-wide">{p.tag}</p>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        p.status === "Live" ? "bg-signal-teal/10 text-signal-teal" : "bg-signal-line text-signal-mist"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-signal-fog mt-1.5 group-hover:text-signal-teal transition-colors duration-300">
                    {p.title}
                  </h3>

                  {/* Postgres "desc" column eka pennaweema saha line clamping */}
                  <p className="text-xs sm:text-sm text-signal-mist mt-2 leading-relaxed line-clamp-2 flex-1">
                    {p.desc || p.short_desc}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.stack?.slice(0, 4).map((s) => (
                      <span key={s} className="text-[10px] font-mono text-signal-mist border border-signal-line rounded px-1.5 py-0.5">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal Component */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto panel rounded-2xl"
            >
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-4 right-4 z-10 w-9 h-9 grid place-items-center rounded-full bg-signal-bg/80 text-signal-mist hover:text-signal-teal transition-colors"
              >
                <X size={18} />
              </button>

              <ProjectImage src={selected.img} title={selected.title} tall />

              <div className="p-5 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs text-signal-amber uppercase tracking-wide">{selected.tag}</p>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      selected.status === "Live" ? "bg-signal-teal/10 text-signal-teal" : "bg-signal-line text-signal-mist"
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>
                <h3 className="font-display font-bold text-2xl text-signal-fog mt-2">{selected.title}</h3>

                <p className="text-sm text-signal-mist mt-4 leading-relaxed">
                  {selected.full_desc || selected.desc || selected.short_desc}
                </p>

                <div className="mt-6">
                  <h4 className="font-mono text-xs text-signal-teal uppercase tracking-wide mb-3">Key Features</h4>
                  <ul className="space-y-2">
                    {selected.features?.map((f, i) => (
                      <motion.li
                        key={f}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="text-sm text-signal-fog/90 flex items-start gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-signal-teal mt-1.5 shrink-0" /> {f}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <h4 className="font-mono text-xs text-signal-violet uppercase tracking-wide mb-3">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {selected.stack?.map((s) => (
                      <span key={s} className="text-xs font-mono text-signal-mist border border-signal-line rounded px-2.5 py-1">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Live Demo saha View Code buttons hamawitama dis wenawa */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={selected.live_url || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-5 py-2.5 rounded hover:bg-signal-teal/90 transition-colors"
                  >
                    <ExternalLink size={16} /> Live Demo
                  </a>
                  <a
                    href={selected.code_url || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 border border-signal-line text-signal-fog font-mono text-sm px-5 py-2.5 rounded hover:border-signal-teal/50 transition-colors"
                  >
                    <Github size={16} /> View Code
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ProjectImage({ src, title, tall, overlay }: { src: string; title: string; tall?: boolean; overlay?: boolean }) {
  const [ok, setOk] = useState(true);

  // Gradient div ekak nathuwa mask ekakin fade karanawa -> boundary line ekak nathi wenawa
  const fadeMask = "linear-gradient(to bottom, #000 0%, #000 65%, transparent 100%)";

  return (
    <div
      style={{ WebkitMaskImage: fadeMask, maskImage: fadeMask }}
      className={`relative w-full overflow-hidden isolate transform-gpu ${
        tall ? "h-52 sm:h-64" : "h-32 sm:h-36 md:h-40"
      }`}
    >
      {ok ? (
        <img
          src={src}
          alt={title}
          onError={() => setOk(false)}
          className="absolute inset-0 w-full h-full object-cover will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-signal-panel to-signal-bg">
          <Folder className="text-signal-teal/40" size={28} />
          <span className="font-mono text-[10px] text-signal-mist/60 text-center px-3">Image URL: {src}</span>
        </div>
      )}

      {overlay && (
        <div className="absolute inset-0 bg-signal-bg/70 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out flex items-center justify-center">
          <span className="flex items-center gap-2 font-mono text-sm text-signal-teal border border-signal-teal/40 rounded-full px-4 py-2 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
            View Project <ArrowRight size={15} />
          </span>
        </div>
      )}
    </div>
  );
}
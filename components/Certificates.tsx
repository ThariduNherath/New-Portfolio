"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Award, ExternalLink, X, ShieldCheck, ZoomIn } from "lucide-react";
import { SectionHeading } from "./Skills";

type Cert = {
  id: number; title: string; issuer: string; issued: string; description: string;
  credential_url: string; img: string; skills: string[];
};

function CertImage({ src, title, contain }: { src: string; title: string; contain?: boolean }) {
  const [ok, setOk] = useState(true);
  if (src && ok) {
    return <img src={src} alt={title} onError={() => setOk(false)} className={`w-full h-full ${contain ? "object-contain" : "object-cover"}`} />;
  }
  return (
    <div className="w-full h-full grid place-items-center bg-gradient-to-br from-signal-teal/15 via-signal-bg to-signal-violet/15">
      <Award className="text-signal-teal/60" size={40} />
    </div>
  );
}

// 3D tilt card: follows the cursor, with a light sweep on hover
function TiltCard({ c, i, onOpen }: { c: Cert; i: number; onOpen: () => void }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [9, -9]), { stiffness: 220, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-9, 9]), { stiffness: 220, damping: 20 });

  const move = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      className="min-w-0"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
      style={{ perspective: 900 }}
    >
      <motion.button
        type="button"
        onClick={onOpen}
        onMouseMove={move}
        onMouseLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative w-full min-w-0 text-left panel rounded-xl overflow-hidden hover:border-signal-teal/50 hover:shadow-xl hover:shadow-black/30 transition-[border-color,box-shadow] duration-300"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-signal-bg">
          <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
            <CertImage src={c.img} title={c.title} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-signal-panel via-transparent to-transparent pointer-events-none" />
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />
          <span className="absolute top-3 right-3 w-8 h-8 grid place-items-center rounded-full bg-signal-bg/80 text-signal-teal opacity-0 group-hover:opacity-100 transition-opacity">
            <ZoomIn size={15} />
          </span>
        </div>
        <div className="p-4 sm:p-5" style={{ transform: "translateZ(30px)" }}>
          <p className="font-mono text-[11px] text-signal-amber uppercase tracking-wide truncate">{c.issuer || "Certificate"}</p>
          <h3 className="font-display font-semibold text-signal-fog mt-1.5 leading-snug line-clamp-2 group-hover:text-signal-teal transition-colors">{c.title}</h3>
          {c.issued && <p className="font-mono text-[11px] text-signal-mist mt-2">{c.issued}</p>}
        </div>
      </motion.button>
    </motion.div>
  );
}

export default function Certificates() {
  const [certs, setCerts] = useState<Cert[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<Cert | null>(null);

  useEffect(() => {
    fetch("/api/certificates", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setCerts(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <section id="certs" className="relative overflow-x-clip py-16 sm:py-20 md:py-24 border-t border-signal-line bg-signal-panel/30">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading eyebrow="Achievements" title="Certificates" />
          {!!certs.length && <p className="font-mono text-xs text-signal-mist">{certs.length} earned · click to view</p>}
        </div>

        {loading && <p className="mt-10 font-mono text-sm text-signal-mist">Loading...</p>}
        {!loading && !certs.length && <p className="mt-10 font-mono text-sm text-signal-mist">No certificates added yet.</p>}

        <div className="mt-10 md:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {certs.map((c, i) => <TiltCard key={c.id} c={c} i={i} onOpen={() => setOpen(c)} />)}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto panel rounded-2xl"
            >
              <button
                onClick={() => setOpen(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-signal-bg/80 text-signal-mist hover:text-signal-teal transition-colors"
              >
                <X size={18} />
              </button>

              <div className="bg-signal-bg h-56 sm:h-80 md:h-[26rem]">
                <CertImage src={open.img} title={open.title} contain />
              </div>

              <div className="p-5 sm:p-7">
                <div className="flex items-center gap-2 font-mono text-xs text-signal-teal">
                  <ShieldCheck size={15} /> {open.issuer || "Certificate"}
                  {open.issued && <span className="text-signal-mist">· {open.issued}</span>}
                </div>
                <h3 className="font-display font-bold text-2xl text-signal-fog mt-2">{open.title}</h3>
                {open.description && <p className="text-sm text-signal-mist mt-4 leading-relaxed whitespace-pre-line">{open.description}</p>}

                {!!open.skills.length && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {open.skills.map((s) => (
                      <span key={s} className="text-xs font-mono text-signal-mist border border-signal-line rounded px-2.5 py-1">{s}</span>
                    ))}
                  </div>
                )}

                {open.credential_url && (
                  <a
                    href={open.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 mt-6 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-5 py-2.5 rounded hover:bg-signal-teal/90 transition-colors"
                  >
                    <ExternalLink size={16} /> Verify credential
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
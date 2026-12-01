"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Layout, Server, Wrench, Code2 } from "lucide-react";
import {
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiThreedotjs, SiFramer, SiRedux,
  SiNodedotjs, SiExpress, SiPhp, SiMongodb, SiPostgresql, SiJsonwebtokens, SiDocker,
  SiGit, SiGithub, SiVercel, SiPostman, SiFigma, SiLinux, SiGithubactions,
  SiJavascript, SiPython, SiMysql, SiFirebase, SiFlutter, SiDart, SiPrisma,
} from "react-icons/si";
import { DEFAULT_SKILLS } from "@/lib/defaults";
import { useSetting } from "@/lib/useSetting";

// Original icons + colours (වෙනස් කරලා නැහැ)
const ICONS: Record<string, { Icon: any; hex: string }> = {
  react: { Icon: SiReact, hex: "#61DAFB" },
  nextjs: { Icon: SiNextdotjs, hex: "#FFFFFF" },
  typescript: { Icon: SiTypescript, hex: "#3178C6" },
  javascript: { Icon: SiJavascript, hex: "#F7DF1E" },
  tailwindcss: { Icon: SiTailwindcss, hex: "#38BDF8" },
  threejs: { Icon: SiThreedotjs, hex: "#FFFFFF" },
  framermotion: { Icon: SiFramer, hex: "#FF0055" },
  redux: { Icon: SiRedux, hex: "#764ABC" },
  zustandredux: { Icon: SiRedux, hex: "#764ABC" },
  nodejs: { Icon: SiNodedotjs, hex: "#5FA04E" },
  express: { Icon: SiExpress, hex: "#FFFFFF" },
  expressjs: { Icon: SiExpress, hex: "#FFFFFF" },
  php: { Icon: SiPhp, hex: "#777BB4" },
  python: { Icon: SiPython, hex: "#3776AB" },
  mongodb: { Icon: SiMongodb, hex: "#47A248" },
  postgresql: { Icon: SiPostgresql, hex: "#4169E1" },
  postgres: { Icon: SiPostgresql, hex: "#4169E1" },
  mysql: { Icon: SiMysql, hex: "#4479A1" },
  prisma: { Icon: SiPrisma, hex: "#FFFFFF" },
  firebase: { Icon: SiFirebase, hex: "#FFCA28" },
  flutter: { Icon: SiFlutter, hex: "#02569B" },
  dart: { Icon: SiDart, hex: "#0175C2" },
  jwtoauth: { Icon: SiJsonwebtokens, hex: "#D63AFF" },
  jwt: { Icon: SiJsonwebtokens, hex: "#D63AFF" },
  docker: { Icon: SiDocker, hex: "#2496ED" },
  git: { Icon: SiGit, hex: "#F05032" },
  gitgithub: { Icon: SiGit, hex: "#F05032" },
  github: { Icon: SiGithub, hex: "#FFFFFF" },
  vercel: { Icon: SiVercel, hex: "#FFFFFF" },
  postman: { Icon: SiPostman, hex: "#FF6C37" },
  figma: { Icon: SiFigma, hex: "#F24E1E" },
  vscode: { Icon: Code2, hex: "#007ACC" },
  linux: { Icon: SiLinux, hex: "#FCC624" },
  cicd: { Icon: SiGithubactions, hex: "#2088FF" },
  githubactions: { Icon: SiGithubactions, hex: "#2088FF" },
};
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const dedupe = (a: string[]) => a.filter((s, i) => a.findIndex((x) => key(x) === key(s)) === i);

const GROUP_ICONS = [Layout, Server, Wrench];
const GROUP_COLORS = ["text-signal-teal", "text-signal-violet", "text-signal-amber"];

// map එකේ නැති ඒවාට: /api/icon, නැත්නම් Code2
function ApiIcon({ name }: { name: string }) {
  const [ok, setOk] = useState(true);
  if (!ok) return <Code2 size={14} style={{ color: "#8A93A6" }} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/api/icon?name=${encodeURIComponent(name)}`} alt="" width={14} height={14} loading="lazy" onError={() => setOk(false)} />
  );
}

function SkillIcon({ name }: { name: string }) {
  const known = ICONS[key(name)];
  if (known) return <known.Icon style={{ color: known.hex }} size={14} />;
  return <ApiIcon name={name} />;
}

export default function Skills() {
  const data = useSetting("skills", DEFAULT_SKILLS);

  return (
    <section id="stack" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <SectionHeading eyebrow="Capabilities" title="Full-Stack Toolkit" />
        <div className="mt-12 md:mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {data.groups.map((g, i) => {
            const GIcon = GROUP_ICONS[i % 3];
            return (
              <motion.div
                key={g.title + i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="panel rounded-xl p-5 sm:p-6 hover:border-signal-teal/40 transition-colors"
              >
                <GIcon className={`${GROUP_COLORS[i % 3]} mb-4`} size={26} />
                <h3 className="font-display font-bold text-lg text-signal-fog mb-5">{g.title}</h3>
                <ul className="grid grid-cols-2 gap-3">
                  {dedupe(g.items).map((name, idx) => (
                    <motion.li key={`${name}-${idx}`} whileHover={{ x: 3 }} className="group flex items-center gap-2 font-mono text-xs text-signal-mist">
                      <span className="shrink-0 grid place-items-center w-6 h-6 rounded-md bg-[#0A0E14] group-hover:scale-110 transition-transform">
                        <SkillIcon name={name} />
                      </span>
                      <span className="truncate">{name}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <p className="font-mono text-signal-teal text-xs tracking-widest uppercase mb-3">{eyebrow}</p>
      <h2 className="font-display font-bold text-3xl md:text-4xl text-signal-fog">{title}</h2>
      {sub && <p className="mt-3 text-signal-mist max-w-xl">{sub}</p>}
    </motion.div>
  );
}
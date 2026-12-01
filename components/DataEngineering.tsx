"use client";
import { motion } from "framer-motion";
import { Database, GitBranch, LineChart, Workflow } from "lucide-react";
import { SiApacheairflow, SiApachespark, SiPandas, SiPostgresql, SiDocker, SiStreamlit, SiGooglegemini } from "react-icons/si";
import { SectionHeading } from "./Skills";

const pipeline = [
  { icon: Database, label: "Ingest", detail: "APIs, yfinance, CSV, batch/stream sources" },
  { icon: Workflow, label: "Orchestrate", detail: "Airflow DAGs, scheduled & event-driven jobs" },
  { icon: GitBranch, label: "Transform", detail: "PySpark, pandas, dbt-style modeling" },
  { icon: LineChart, label: "Serve", detail: "PostgreSQL, Streamlit dashboards, APIs" },
];

const tools = [
  { name: "Apache Airflow", Icon: SiApacheairflow, hex: "#017CEE" },
  { name: "PySpark", Icon: SiApachespark, hex: "#E25A1C" },
  { name: "Pandas", Icon: SiPandas, hex: "#150458", border: true },
  { name: "PostgreSQL", Icon: SiPostgresql, hex: "#4169E1" },
  { name: "Docker Compose", Icon: SiDocker, hex: "#2496ED" },
  { name: "Pinecone", Icon: Database, hex: "#2DD4BF" },
  { name: "Streamlit", Icon: SiStreamlit, hex: "#FF4B4B" },
  { name: "Gemini API", Icon: SiGooglegemini, hex: "#4285F4" },
];

export default function DataEngineering() {
  return (
    <section id="data" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line bg-signal-panel/30">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <SectionHeading
          eyebrow="Beyond the app"
          title="Data Engineering"
          sub="Alongside full stack development, I design and ship data pipelines moving raw data through orchestrated, testable stages into analytics ready systems."
        />

        <div className="mt-12 md:mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pipeline.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative panel rounded-xl p-5"
            >
              <p.icon className="text-signal-teal mb-3" size={22} />
              <h4 className="font-display font-semibold text-signal-fog">{p.label}</h4>
              <p className="text-xs text-signal-mist mt-2 leading-relaxed">{p.detail}</p>
              {i < pipeline.length - 1 && (
                <svg className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-4 text-signal-teal/50" viewBox="0 0 32 16">
                  <line x1="0" y1="8" x2="26" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" className="animate-flow" />
                  <path d="M22 3 L28 8 L22 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              )}
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-2.5 sm:gap-3">
          {tools.map(({ name, Icon, hex, border }) => (
            <motion.span
              key={name}
              whileHover={{ y: -3 }}
              className={`flex items-center gap-2 font-mono text-[11px] sm:text-xs text-signal-fog border rounded-full px-3 py-1.5 ${border ? "border-signal-line" : "border-signal-amber/20"}`}
            >
              <Icon style={{ color: hex }} size={14} /> {name}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";
import { motion } from "framer-motion";
import { GraduationCap, Rocket, Database, Briefcase } from "lucide-react";
import { SectionHeading } from "./Skills";

const items = [
  { icon: GraduationCap, when: "2027 - Present", title: "BIT (Bachelor of Information Technology)", org: "University of Moratuwa, Sri Lanka", text: "Studying software engineering, databases, networking and data structures alongside hands on projects." },
  { icon: Rocket, when: "2027 - Present", title: "Full Stack Projects", org: "Self driven", text: "Built NEXUS 2025, DocuMind AI, ServiceBoard and more using Next.js, Node.js, MongoDB and PostgreSQL." },
  { icon: Database, when: "2027 - Present", title: "Data Engineering", org: "Self learning", text: "Airflow ETL pipelines, PySpark transformations, Docker and Streamlit dashboards." },
  { icon: Briefcase, when: "Next", title: "Internship / Trainee Role", org: "Open to opportunities", text: "Looking for a Full Stack or Data Engineering internship to grow with a real team." },
];

export default function Timeline() {
  return (
    <section id="journey" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <SectionHeading eyebrow="Experience & Education" title="My Journey" />
        <ol className="relative mt-12 ml-4 border-l border-signal-line space-y-9">
          {items.map((it, i) => (
            <motion.li
              key={it.title}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative pl-8 sm:pl-10"
            >
              <span className="absolute -left-[17px] top-0 w-8 h-8 rounded-full bg-signal-bg border border-signal-teal/50 grid place-items-center text-signal-teal">
                <it.icon size={15} />
              </span>
              <p className="font-mono text-xs text-signal-amber">{it.when}</p>
              <h3 className="font-display font-semibold text-lg text-signal-fog mt-1">{it.title}</h3>
              <p className="text-sm text-signal-teal">{it.org}</p>
              <p className="text-sm text-signal-mist mt-2 leading-relaxed max-w-2xl">{it.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
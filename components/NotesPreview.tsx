"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./Skills";
import { posts, fmt } from "@/lib/posts";

export default function NotesPreview() {
  return (
    <section id="notes" className="relative py-16 sm:py-20 md:py-24 border-t border-signal-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Learning in public" title="Latest Notes" />
          <Link href="/blog" className="flex items-center gap-1.5 font-mono text-sm text-signal-teal hover:underline">
            All notes <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.slice(0, 3).map((p, i) => (
            <motion.div
              key={p.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
            >
              <Link href={`/blog/${p.slug}`} className="panel rounded-xl p-5 block h-full hover:border-signal-teal/40 transition-colors">
                <p className="font-mono text-[11px] text-signal-amber uppercase">{p.tag}</p>
                <h3 className="font-display font-semibold text-lg text-signal-fog mt-2">{p.title}</h3>
                <p className="text-sm text-signal-mist mt-2 leading-relaxed">{p.summary}</p>
                <p className="font-mono text-[11px] text-signal-mist mt-4">{fmt(p.date)}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { posts, fmt } from "@/lib/posts";

export const metadata = {
  title: "Notes",
  description: "Learning notes on data engineering and full-stack development.",
};

export default function Blog() {
  return (
    <main className="bg-signal-bg min-h-screen">
      <Navbar />
      <section className="max-w-3xl mx-auto px-5 sm:px-6 pt-28 pb-20">
        <p className="font-mono text-signal-teal text-xs tracking-widest uppercase mb-3">Learning in public</p>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-signal-fog">Notes</h1>
        <div className="mt-10 space-y-4">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="panel rounded-xl p-5 block hover:border-signal-teal/40 transition-colors">
              <p className="font-mono text-[11px] text-signal-amber uppercase">{p.tag} · {fmt(p.date)}</p>
              <h2 className="font-display font-semibold text-xl text-signal-fog mt-2">{p.title}</h2>
              <p className="text-sm text-signal-mist mt-2">{p.summary}</p>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
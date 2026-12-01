import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { posts, fmt } from "@/lib/posts";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  return { title: p ? p.title : "Not found", description: p?.summary };
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <main className="bg-signal-bg min-h-screen">
      <Navbar />
      <article className="max-w-3xl mx-auto px-5 sm:px-6 pt-28 pb-20">
        <Link href="/blog" className="font-mono text-xs text-signal-teal hover:underline">
          ← All notes
        </Link>
        <p className="font-mono text-[11px] text-signal-amber uppercase mt-6">
          {p.tag} · {fmt(p.date)}
        </p>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-signal-fog mt-2">
          {p.title}
        </h1>
        <div className="mt-8 space-y-5">
          {p.body.map((b, i) =>
            b.t === "h" ? (
              <h2 key={i} className="font-display font-semibold text-xl text-signal-fog pt-3">
                {b.v}
              </h2>
            ) : b.t === "code" ? (
              <pre key={i} className="panel rounded-lg p-4 overflow-x-auto text-xs font-mono text-signal-fog">
                {b.v}
              </pre>
            ) : (
              <p key={i} className="text-signal-mist leading-relaxed">
                {b.v}
              </p>
            )
          )}
        </div>
      </article>
      <Footer />
    </main>
  );
}
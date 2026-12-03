"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FolderKanban, Eye, Users, MailOpen } from "lucide-react";
import { Project, Msg, cat, COLORS } from "./shared";

type KN = { k: string; n: number }[];
const kn = (a?: KN): [string, number][] => (a ?? []).map((r) => [r.k, r.n]);
const rn = (c: string) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c) || c; } catch { return c; } };
const fmtS = (s?: number) => (!s ? "-" : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

type Analytics = {
  views30: number; visitors30: number; views_all: number; clicks_all: number;
  series: { day: string; views: number; uniq: number }[];
  top: { ref: string; clicks: number }[];
  recent: { created_at: string; type: string; ref: string; path: string; country: string; city: string; device: string; browser: string; os: string; screen: string; lang: string; referrer: string; is_returning: boolean; seconds: number; scroll: number }[];
  countries: KN; devices: KN; browsers: KN; oses: KN; sources: KN;
  ret: number; total: number; avg_sec: number; avg_scroll: number;
};

function useCount(n: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const s = performance.now();
    const f = (t: number) => { const p = Math.min((t - s) / 700, 1); setV(Math.round(n * p)); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return v;
}

function Stat({ icon: Icon, label, value, color, sub }: { icon: any; label: string; value: number; color: string; sub?: string }) {
  const v = useCount(value);
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="panel rounded-xl p-4 sm:p-5 relative overflow-hidden">
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full blur-2xl opacity-20" style={{ background: color }} />
      <Icon size={20} style={{ color }} />
      <p className="font-display font-bold text-3xl text-signal-fog mt-3">{v}</p>
      <p className="font-mono text-[11px] text-signal-mist mt-1 uppercase tracking-wide">{label}</p>
      {sub && <p className="font-mono text-[10px] text-signal-mist/70 mt-0.5">{sub}</p>}
    </motion.div>
  );
}

function Bars({ data }: { data: Analytics["series"] }) {
  const max = Math.max(1, ...data.map((d) => d.views));
  const W = 280, H = 100, bw = W / Math.max(data.length, 1);
  return (
    <svg viewBox={`0 0 ${W} ${H + 16}`} className="w-full h-auto">
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1="0" x2={W} y1={H - H * g} y2={H - H * g} stroke="#8A93A6" strokeOpacity="0.15" strokeWidth="0.5" />
      ))}
      {data.map((d, i) => {
        const h = (d.views / max) * H, u = (d.uniq / max) * H;
        return (
          <g key={d.day + i}>
            <title>{`${d.day}: ${d.views} views, ${d.uniq} visitors`}</title>
            <rect x={i * bw + 2} y={H - h} width={bw - 4} height={Math.max(h, 1)} rx="2" fill="#2DD4BF" opacity="0.35" />
            <rect x={i * bw + 5} y={H - u} width={bw - 10} height={Math.max(u, 0)} rx="1.5" fill="#8B7CF6" />
          </g>
        );
      })}
      {data.length > 0 && (
        <>
          <text x="0" y={H + 12} fontSize="8" fill="#8A93A6">{data[0].day}</text>
          <text x={W} y={H + 12} fontSize="8" fill="#8A93A6" textAnchor="end">{data[data.length - 1].day}</text>
        </>
      )}
    </svg>
  );
}

function Donut({ data }: { data: [string, number][] }) {
  const total = data.reduce((a, [, n]) => a + n, 0) || 1;
  const R = 40, C = 2 * Math.PI * R;
  let off = 0;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90 shrink-0">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#8A93A6" strokeOpacity="0.2" strokeWidth="12" />
        {data.map(([k, n]) => {
          const len = (n / total) * C;
          const el = <circle key={k} cx="50" cy="50" r={R} fill="none" stroke={COLORS[k]} strokeWidth="12" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />;
          off += len;
          return el;
        })}
      </svg>
      <ul className="space-y-1.5">
        {data.map(([k, n]) => (
          <li key={k} className="flex items-center gap-2 font-mono text-xs text-signal-mist">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: COLORS[k] }} /> {k} <span className="text-signal-fog">{n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarList({ rows, empty }: { rows: [string, number][]; empty: string }) {
  const max = rows[0]?.[1] || 1;
  if (!rows.length) return <p className="text-sm text-signal-mist">{empty}</p>;
  return (
    <div className="space-y-2.5">
      {rows.map(([k, n]) => (
        <div key={k} className="flex items-center gap-3">
          <span className="font-mono text-xs text-signal-mist w-28 truncate" title={k}>{k}</span>
          <div className="flex-1 h-2 bg-signal-line rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(n / max) * 100}%` }} transition={{ duration: 0.8 }} className="h-full rounded-full bg-gradient-to-r from-signal-teal to-signal-violet" />
          </div>
          <span className="font-mono text-xs text-signal-fog w-6 text-right">{n}</span>
        </div>
      ))}
    </div>
  );
}

export default function Overview({ projects, messages }: { projects: Project[]; messages: Msg[] }) {
  const [an, setAn] = useState<Analytics | null>(null);
  const [anErr, setAnErr] = useState(false);

  useEffect(() => {
    const load = () =>
      fetch("/api/analytics", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => { setAn(d); setAnErr(false); })
        .catch(() => setAnErr(true));
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), 30000);
    return () => clearInterval(t);
  }, []);

  const s = useMemo(() => {
    const byCat: Record<string, number> = {}, tech: Record<string, number> = {};
    projects.forEach((p) => {
      byCat[cat(p.tag)] = (byCat[cat(p.tag)] || 0) + 1;
      p.stack.forEach((t) => (tech[t] = (tech[t] || 0) + 1));
    });
    return {
      published: projects.filter((p) => p.published).length,
      cats: Object.entries(byCat) as [string, number][],
      tech: Object.entries(tech).sort((a, b) => b[1] - a[1]).slice(0, 6) as [string, number][],
    };
  }, [projects]);

  const unread = messages.filter((m) => !m.is_read).length;

  const breakdowns: [string, [string, number][]][] = [
    ["Countries", (an?.countries ?? []).map((r) => [rn(r.k), r.n] as [string, number])],
    ["Traffic sources", kn(an?.sources)],
    ["Devices", kn(an?.devices)],
    ["Browsers", kn(an?.browsers)],
    ["Operating systems", kn(an?.oses)],
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Stat icon={FolderKanban} label="Projects" value={projects.length} color="#2DD4BF" sub={`${s.published} published`} />
        <Stat icon={Eye} label="Views (30d)" value={an?.views30 ?? 0} color="#F5A623" sub={an ? `${an.views_all} all time` : undefined} />
        <Stat icon={Users} label="Visitors (30d)" value={an?.visitors30 ?? 0} color="#8B7CF6" sub={an ? `${an.clicks_all} project clicks` : undefined} />
        <Stat icon={MailOpen} label="Unread messages" value={unread} color="#38BDF8" sub={`${messages.length} total`} />
      </section>

      <section className="grid lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="panel rounded-xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono text-xs text-signal-teal uppercase tracking-wide">Last 14 days</h2>
            <div className="flex items-center gap-3 font-mono text-[10px] text-signal-mist">
              <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-signal-teal/40 inline-block" /> views</span>
              <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-signal-violet inline-block" /> visitors</span>
            </div>
          </div>
          {an ? <Bars data={an.series} /> : <p className="text-sm text-signal-mist">{anErr ? "Analytics unavailable. Did you run setup.sql?" : "Loading..."}</p>}
        </div>
        <div className="panel rounded-xl p-5">
          <h2 className="font-mono text-xs text-signal-amber uppercase tracking-wide mb-4">Most clicked projects</h2>
          <BarList rows={(an?.top ?? []).map((t) => [t.ref, t.clicks])} empty="No clicks yet." />
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-3 sm:gap-4">
        <div className="panel rounded-xl p-5">
          <h2 className="font-mono text-xs text-signal-teal uppercase tracking-wide mb-4">By category</h2>
          {s.cats.length ? <Donut data={s.cats} /> : <p className="text-sm text-signal-mist">No data yet.</p>}
        </div>
        <div className="panel rounded-xl p-5">
          <h2 className="font-mono text-xs text-signal-violet uppercase tracking-wide mb-4">Top technologies</h2>
          <BarList rows={s.tech} empty="No data yet." />
        </div>
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {breakdowns.map(([title, rows]) => (
          <div key={title} className="panel rounded-xl p-5">
            <h2 className="font-mono text-xs text-signal-teal uppercase tracking-wide mb-4">{title}</h2>
            <BarList rows={rows} empty="No data yet." />
          </div>
        ))}
        <div className="panel rounded-xl p-5">
          <h2 className="font-mono text-xs text-signal-amber uppercase tracking-wide mb-4">Engagement</h2>
          <ul className="space-y-2 font-mono text-xs text-signal-mist">
            <li>Returning visitors <span className="text-signal-fog float-right">{an?.total ? Math.round((an.ret / an.total) * 100) : 0}%</span></li>
            <li>Avg time on page <span className="text-signal-fog float-right">{fmtS(an?.avg_sec)}</span></li>
            <li>Avg scroll depth <span className="text-signal-fog float-right">{an?.avg_scroll ?? 0}%</span></li>
          </ul>
        </div>
      </section>

      <section className="panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-xs text-signal-violet uppercase tracking-wide">Recent activity</h2>
          <span className="font-mono text-[10px] text-signal-mist">last {an?.recent?.length ?? 0} events</span>
        </div>
        {!an?.recent?.length ? (
          <p className="text-sm text-signal-mist">No activity yet.</p>
        ) : (
          <div className="overflow-auto max-h-[460px] rounded-lg border border-signal-line">
            <table className="w-full min-w-[860px] text-left font-mono text-[11px] text-signal-mist border-collapse">
              <thead className="sticky top-0 z-10 bg-signal-panel text-signal-fog">
                <tr className="border-b border-signal-line">
                  {[
                    ["When", "w-[110px]"],
                    ["Event", "w-[230px]"],
                    ["Page", "w-[60px]"],
                    ["Location", "w-[140px]"],
                    ["Device", "w-[190px]"],
                    ["Source", "w-[90px]"],
                    ["Time · Scroll", "w-[100px]"],
                    ["Visitor", "w-[90px]"],
                  ].map(([h, w]) => (
                    <th key={h} className={`${w} px-3 py-2.5 font-medium uppercase tracking-wide text-[10px]`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {an.recent.map((r, i) => {
                  const view = r.type === "view";
                  const dash = <span className="text-signal-mist/40">-</span>;
                  const loc = [r.city, r.country && rn(r.country)].filter(Boolean).join(", ");
                  const dev = [r.device, r.browser, r.os].filter(Boolean).join(" · ");
                  return (
                    <tr key={i} className="border-b border-signal-line/60 last:border-0 hover:bg-signal-line/20 transition-colors align-middle">
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span className="text-signal-fog">
                          {new Date(r.created_at).toLocaleString("en-GB", { day: "numeric", month: "short" })}
                        </span>
                        <span className="block text-[10px]">
                          {new Date(r.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className={`shrink-0 w-1.5 h-1.5 rounded-full ${view ? "bg-signal-teal" : "bg-signal-amber"}`} />
                          <span className="text-signal-fog truncate max-w-[200px]" title={view ? "View" : r.ref}>
                            {view ? "Page view" : <>Clicked <span className="text-signal-amber">{r.ref}</span></>}
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5">{r.path || dash}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{loc || dash}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {dev || dash}
                        {(r.screen || r.lang) && <span className="block text-[10px] text-signal-mist/70">{[r.screen, r.lang].filter(Boolean).join(" · ")}</span>}
                      </td>
                      <td className="px-3 py-2.5">{view && r.referrer ? r.referrer : dash}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {view ? `${fmtS(r.seconds)} · ${r.scroll ?? 0}%` : dash}
                      </td>
                      <td className="px-3 py-2.5">
                        {view ? (
                          <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] ${r.is_returning ? "border-signal-violet/50 text-signal-violet" : "border-signal-teal/50 text-signal-teal"}`}>
                            {r.is_returning ? "Returning" : "New"}
                          </span>
                        ) : dash}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { inp } from "../components/admin/shared";

// Search every available tech icon and click one to add it to a skills group
export default function IconBrowser({ groups, onPick }: { groups: string[]; onPick: (name: string, group: number) => void }) {
  const [q, setQ] = useState("");
  const [g, setG] = useState(0);
  const [res, setRes] = useState<string[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      fetch(`/api/icon?search=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => {
          // duplicate නම් (Telefónica ආදිය) ඉවත් කරනවා
          const uniq = Array.from(new Map((d.results || []).map((n: string) => [n.toLowerCase(), n])).values()) as string[];
          setRes(uniq);
          setTotal(d.total || 0);
        })
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="mt-6 border-t border-signal-line pt-5">
      <h3 className="font-display font-semibold text-signal-fog">Icon library {total ? <span className="font-mono text-xs text-signal-mist">({total.toLocaleString()} icons)</span> : null}</h3>
      <p className="text-xs text-signal-mist mt-1">Search a tool, click it to add to the selected group, then press Save above.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <div className="flex items-center gap-2 bg-signal-bg border border-signal-line rounded px-3 py-2 flex-1 min-w-[180px] focus-within:border-signal-teal">
          <Search size={14} className="text-signal-mist" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="jenkins, aws, kafka, react..." className="bg-transparent text-sm text-signal-fog outline-none w-full" />
        </div>
        <select value={g} onChange={(e) => setG(Number(e.target.value))} className={inp + " !mt-0 !w-auto"}>
          {groups.map((t, i) => <option key={i} value={i}>Add to: {t}</option>)}
        </select>
      </div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-64 overflow-y-auto">
        {res.map((name, idx) => (
          <button key={`${name}-${idx}`} type="button" onClick={() => onPick(name, g)} className="flex items-center gap-2 bg-signal-bg border border-signal-line rounded px-2 py-1.5 text-left hover:border-signal-teal/60 transition-colors">
            <span className="shrink-0 grid place-items-center w-6 h-6 rounded bg-[#0A0E14]">
              <img src={`/api/icon?name=${encodeURIComponent(name)}`} alt="" width={14} height={14} loading="lazy" />
            </span>
            <span className="font-mono text-[11px] text-signal-fog truncate">{name}</span>
          </button>
        ))}
        {q.trim() && !res.length && <p className="col-span-full font-mono text-xs text-signal-mist">No icons match "{q}".</p>}
      </div>
    </div>
  );
}
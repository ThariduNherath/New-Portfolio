"use client";
import { useEffect, useState } from "react";
import { Save, Upload, FileText } from "lucide-react";
import { inp, api } from "./shared";
import { DEFAULT_ABOUT, DEFAULT_SKILLS } from "@/lib/defaults";
import IconBrowser from "../IconBrowser";

async function loadSetting(key: string, fb: any) {
  try {
    const d = await (await fetch(`/api/settings?key=${key}`, { cache: "no-store" })).json();
    return d.value || fb;
  } catch { return fb; }
}

export default function ContentTab() {
  const [about, setAbout] = useState<any>(DEFAULT_ABOUT);
  const [skills, setSkills] = useState<{ title: string; items: string }[]>(
    DEFAULT_SKILLS.groups.map((g) => ({ title: g.title, items: g.items.join(", ") }))
  );
  const [cv, setCv] = useState<{ name: string; updated_at: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [saved, setSaved] = useState("");

  const loadCv = () => fetch("/api/resume?info=1", { cache: "no-store" }).then((r) => r.json()).then(setCv).catch(() => {});

  useEffect(() => {
    loadSetting("about", DEFAULT_ABOUT).then(setAbout);
    loadSetting("skills", DEFAULT_SKILLS).then((d) =>
      setSkills(d.groups.map((g: any) => ({ title: g.title, items: g.items.join(", ") })))
    );
    loadCv();
  }, []);

  const flash = (k: string) => { setSaved(k); setTimeout(() => setSaved(""), 2000); };

  const saveAbout = async () => {
    setBusy("about");
    const ok = await api("/api/settings", "PUT", { key: "about", value: about });
    setBusy(""); if (ok) flash("about");
  };
  const saveSkills = async () => {
    setBusy("skills");
    const value = { groups: skills.map((g) => ({ title: g.title.trim() || "Group", items: g.items.split(",").map((s) => s.trim()).filter(Boolean) })) };
    const ok = await api("/api/settings", "PUT", { key: "skills", value });
    setBusy(""); if (ok) flash("skills");
  };
  const upload = async (f: File) => {
    if (f.type !== "application/pdf") return alert("PDF files only");
    if (f.size > 4 * 1024 * 1024) return alert("Max 4MB");
    setBusy("cv");
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/resume", { method: "POST", body: fd });
    setBusy("");
    if (!r.ok) return alert("Upload failed: " + (await r.text()));
    flash("cv"); loadCv();
  };

  const SaveBtn = ({ k, onClick }: { k: string; onClick: () => void }) => (
    <button onClick={onClick} disabled={busy === k} className="flex items-center gap-2 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-4 py-2 rounded hover:bg-signal-teal/90 disabled:opacity-50">
      <Save size={15} /> {busy === k ? "Saving..." : saved === k ? "Saved ✓" : "Save"}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="panel rounded-xl p-5">
        <h2 className="font-display font-bold text-lg text-signal-fog mb-4">Resume / CV</h2>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-signal-mist min-w-0">
            <FileText size={18} className="text-signal-teal shrink-0" />
            <span className="truncate">{cv ? `${cv.name} · ${new Date(cv.updated_at).toLocaleDateString("en-GB")}` : "No upload yet (using public/resume.pdf if it exists)"}</span>
          </div>
          <label className="flex items-center gap-2 cursor-pointer font-mono text-xs border border-dashed border-signal-teal/50 text-signal-teal rounded px-4 py-2 hover:bg-signal-teal/10">
            <Upload size={14} /> {busy === "cv" ? "Uploading..." : saved === "cv" ? "Uploaded ✓" : "Upload new PDF"}
            <input type="file" accept="application/pdf" hidden disabled={busy === "cv"} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <a href="/api/resume" target="_blank" className="font-mono text-xs text-signal-mist hover:text-signal-teal underline">Preview</a>
        </div>
      </div>

      <div className="panel rounded-xl p-5">
        <h2 className="font-display font-bold text-lg text-signal-fog mb-4">About section</h2>
        <label className="font-mono text-xs text-signal-mist">Paragraph 1</label>
        <textarea rows={4} value={about.bio1} onChange={(e) => setAbout({ ...about, bio1: e.target.value })} className={inp} />
        <label className="font-mono text-xs text-signal-mist mt-3 block">Paragraph 2</label>
        <textarea rows={4} value={about.bio2} onChange={(e) => setAbout({ ...about, bio2: e.target.value })} className={inp} />
        <p className="font-mono text-xs text-signal-mist mt-4">Stat cards</p>
        <div className="grid sm:grid-cols-2 gap-3 mt-1">
          {about.stats.map((s: any, i: number) => (
            <div key={i} className="flex gap-2">
              <input value={s.value} onChange={(e) => { const st = [...about.stats]; st[i] = { ...s, value: e.target.value }; setAbout({ ...about, stats: st }); }} className={inp + " !w-20 !mt-0"} placeholder="9+" />
              <input value={s.label} onChange={(e) => { const st = [...about.stats]; st[i] = { ...s, label: e.target.value }; setAbout({ ...about, stats: st }); }} className={inp + " !mt-0"} placeholder="Label" />
            </div>
          ))}
        </div>
        <div className="mt-4"><SaveBtn k="about" onClick={saveAbout} /></div>
      </div>

      <div className="panel rounded-xl p-5">
        <h2 className="font-display font-bold text-lg text-signal-fog mb-1">Skills</h2>
        <p className="text-xs text-signal-mist mb-4">Comma separated. Known names (React, Docker, MongoDB...) get their brand icon automatically.</p>
        <div className="space-y-4">
          {skills.map((g, i) => (
            <div key={i}>
              <input value={g.title} onChange={(e) => setSkills(skills.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={inp + " !mt-0 font-semibold"} />
              <textarea rows={2} value={g.items} onChange={(e) => setSkills(skills.map((x, j) => (j === i ? { ...x, items: e.target.value } : x)))} className={inp} />
            </div>
          ))}
        </div>
        <div className="mt-4"><SaveBtn k="skills" onClick={saveSkills} /></div>
        <IconBrowser
  groups={skills.map((g) => g.title)}
  onPick={(name, gi) =>
    setSkills(skills.map((x, j) =>
      j === gi ? { ...x, items: x.items.trim() ? x.items.replace(/[,\s]*$/, "") + ", " + name : name } : x
    ))
  }
/>
      </div>
    </div>
  );
}
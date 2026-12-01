"use client";
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Award } from "lucide-react";
import { norm, inp, api } from "./shared";

type Cert = {
  id: number; title: string; issuer: string; issued: string; description: string;
  credential_url: string; img: string; skills: string[];
};
const empty = { title: "", issuer: "", issued: "", description: "", credential_url: "", img: "", skills: "" };

export default function CertificatesTab() {
  const [certs, setCerts] = useState<Cert[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/certificates", { cache: "no-store" });
    if (r.ok) setCerts(await r.json());
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!form.title.trim()) return alert("Title is required");
    setSaving(true);
    const body = {
      title: form.title, issuer: form.issuer, issued: form.issued, description: form.description,
      credential_url: form.credential_url, img: norm(form.img),
      skills: form.skills.split(",").map((s: string) => s.trim()).filter(Boolean),
    };
    const res = await fetch(form.id ? `/api/certificates/${form.id}` : "/api/certificates", {
      method: form.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) { alert("Save failed: " + (await res.text())); return; }
    setForm(null); load();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this certificate?")) return;
    await api(`/api/certificates/${id}`, "DELETE"); load();
  };

  const field = (k: string, label: string, ph = "") => (
    <div>
      <label className="font-mono text-xs text-signal-mist">{label}</label>
      <input value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} placeholder={ph} className={inp} />
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl text-signal-fog">Certificates <span className="font-mono text-xs text-signal-mist">({certs.length})</span></h2>
        <button onClick={() => setForm({ ...empty })} className="flex items-center gap-2 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-4 py-2 rounded hover:bg-signal-teal/90 transition-colors">
          <Plus size={16} /> Add
        </button>
      </div>

      {loading && <p className="font-mono text-sm text-signal-mist">Loading...</p>}
      {!loading && !certs.length && (
        <div className="panel rounded-xl p-8 text-center text-signal-mist">
          <Award className="mx-auto mb-2 text-signal-teal/50" />
          <p className="font-mono text-sm">No certificates yet. Run certs.sql in Neon, then click Add.</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {certs.map((c) => (
          <div key={c.id} className="panel rounded-xl overflow-hidden hover:border-signal-teal/40 transition-colors">
            <div className="h-28 bg-signal-bg grid place-items-center overflow-hidden">
              {c.img ? <img src={c.img} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} className="w-full h-full object-cover" /> : <Award className="text-signal-teal/40" />}
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] text-signal-amber uppercase truncate">{c.issuer || "Certificate"}</p>
              <h3 className="font-display font-semibold text-signal-fog line-clamp-2 mt-0.5">{c.title}</h3>
              <div className="flex items-center justify-between mt-3">
                <span className="font-mono text-[10px] text-signal-mist">{c.issued}</span>
                <div className="flex gap-3">
                  <button title="Edit" onClick={() => setForm({ ...c, skills: c.skills.join(", ") })} className="text-signal-mist hover:text-signal-teal"><Pencil size={15} /></button>
                  <button title="Delete" onClick={() => remove(c.id)} className="text-signal-mist hover:text-red-400"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setForm(null)} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="panel rounded-2xl p-5 sm:p-6 w-full max-w-lg max-h-[88vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-xl text-signal-fog">{form.id ? "Edit Certificate" : "New Certificate"}</h2>
                <button onClick={() => setForm(null)} className="text-signal-mist hover:text-signal-teal"><X size={20} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="font-mono text-xs text-signal-mist">Certificate image (paste relative path)</label>
                  <div className="mt-1 flex items-center gap-3">
                    <div className="w-24 h-16 rounded bg-signal-bg border border-signal-line overflow-hidden shrink-0 grid place-items-center">
                      {form.img ? <img src={norm(form.img)} alt="" className="w-full h-full object-cover" /> : <Award size={18} className="text-signal-mist" />}
                    </div>
                    <input
                      value={form.img || ""}
                      onChange={(e) => setForm({ ...form, img: e.target.value })}
                      onPaste={(e) => { e.preventDefault(); setForm({ ...form, img: norm(e.clipboardData.getData("text")) }); }}
                      onBlur={(e) => setForm({ ...form, img: norm(e.target.value) })}
                      placeholder="public/certs/aws.png"
                      className={inp + " !mt-0"}
                    />
                  </div>
                </div>
                {field("title", "Title", "AWS Certified Cloud Practitioner")}
                {field("issuer", "Issued by", "Amazon Web Services")}
                {field("issued", "Issued date", "Mar 2026")}
                {field("credential_url", "Credential / verify URL", "https://...")}
                <div>
                  <label className="font-mono text-xs text-signal-mist">Description</label>
                  <textarea rows={4} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inp} />
                </div>
                {field("skills", "Skills (comma separated)", "Cloud, EC2, S3")}
              </div>
              <button onClick={save} disabled={saving} className="w-full mt-5 bg-signal-teal text-signal-bg font-mono text-sm font-medium py-2.5 rounded hover:bg-signal-teal/90 transition-colors disabled:opacity-50">
                {saving ? "Saving..." : "Save Certificate"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
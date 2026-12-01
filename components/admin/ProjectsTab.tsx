"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { Plus, Pencil, Trash2, X, Search, Star, Eye, EyeOff, GripVertical, ListOrdered } from "lucide-react";
import { Project, cat, COLORS, norm, inp, api } from "./shared";

const empty = {
  title: "", img: "", tag: "", short_desc: "", full_desc: "", stack: "", features: "",
  status: "Completed", live_url: "#", code_url: "#", featured: false, published: true,
};

export default function ProjectsTab({ projects, reload }: { projects: Project[]; reload: () => void }) {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [showOrder, setShowOrder] = useState(false);
  const [order, setOrder] = useState<Project[]>(projects);
  useEffect(() => { setOrder(projects); }, [projects]);

  const shown = projects.filter(
    (p) => (filter === "All" || cat(p.tag) === filter) && (p.title + p.tag + p.stack.join(" ")).toLowerCase().includes(q.toLowerCase())
  );

  const openEdit = (p: Project) =>
    setForm({ ...p, short_desc: p.short_desc ?? "", stack: p.stack.join(", "), features: p.features.join("\n") });

  const save = async () => {
    setSaving(true);
    const body = {
      title: form.title, img: norm(form.img), tag: form.tag, short_desc: form.short_desc, desc: form.short_desc,
      full_desc: form.full_desc,
      stack: form.stack.split(",").map((s: string) => s.trim()).filter(Boolean),
      features: form.features.split("\n").map((s: string) => s.trim()).filter(Boolean),
      status: form.status, live_url: form.live_url, code_url: form.code_url,
      featured: !!form.featured, published: form.published !== false,
    };
    const res = await fetch(form.id ? `/api/projects/${form.id}` : "/api/projects", {
      method: form.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) { alert("Save failed: " + (await res.text())); return; }
    setForm(null); reload();
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    await api(`/api/projects/${id}`, "DELETE"); reload();
  };
  const flag = async (p: Project, k: "featured" | "published") => {
    await api(`/api/projects/${p.id}`, "PATCH", { [k]: !p[k] }); reload();
  };
  const saveOrder = async () => {
    if (await api("/api/projects/reorder", "POST", { ids: order.map((p) => p.id) })) { alert("Order saved"); reload(); }
  };

  const fields: [string, string][] = [
    ["title", "Title"], ["tag", "Tag (e.g. Full-Stack - Next.js)"], ["short_desc", "Short description"],
    ["live_url", "Live URL"], ["code_url", "Code URL"],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h2 className="font-display font-bold text-xl text-signal-fog mr-auto">Projects</h2>
        <div className="flex items-center gap-2 bg-signal-panel border border-signal-line rounded px-3 py-2 w-full sm:w-56 focus-within:border-signal-teal transition-colors">
          <Search size={14} className="text-signal-mist" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="bg-transparent text-sm text-signal-fog outline-none w-full" />
        </div>
        <button onClick={() => setShowOrder((v) => !v)} className={`flex items-center gap-2 font-mono text-sm px-4 py-2 rounded border transition-colors ${showOrder ? "border-signal-teal text-signal-teal" : "border-signal-line text-signal-mist hover:border-signal-teal/40"}`}>
          <ListOrdered size={16} /> Order
        </button>
        <button onClick={() => setForm({ ...empty })} className="flex items-center gap-2 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-4 py-2 rounded hover:bg-signal-teal/90 transition-colors">
          <Plus size={16} /> Add
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showOrder && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="panel rounded-xl p-4 mb-5">
              <p className="font-mono text-xs text-signal-mist mb-3">Drag to reorder, then save. Featured projects always show first on the site.</p>
              <Reorder.Group axis="y" values={order} onReorder={setOrder} className="space-y-2">
                {order.map((p) => (
                  <Reorder.Item key={p.id} value={p} className="bg-signal-bg border border-signal-line rounded-lg px-3 py-2 flex items-center gap-3 cursor-grab active:cursor-grabbing select-none">
                    <GripVertical size={16} className="text-signal-mist shrink-0" />
                    <span className="text-sm text-signal-fog truncate flex-1">{p.title}</span>
                    {p.featured && <Star size={13} className="text-signal-amber fill-signal-amber shrink-0" />}
                    {!p.published && <span className="font-mono text-[10px] text-signal-amber shrink-0">draft</span>}
                  </Reorder.Item>
                ))}
              </Reorder.Group>
              <button onClick={saveOrder} className="mt-3 bg-signal-teal text-signal-bg font-mono text-sm font-medium px-4 py-2 rounded hover:bg-signal-teal/90">Save order</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-2 mb-5">
        {["All", "Full-Stack", "Frontend", "Backend", "Data Eng","Other"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`font-mono text-xs px-3 py-1.5 rounded-full border transition-colors ${filter === f ? "bg-signal-teal/10 border-signal-teal text-signal-teal" : "border-signal-line text-signal-mist hover:border-signal-teal/40"}`}>{f}</button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <AnimatePresence>
          {shown.map((p) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className={`panel rounded-xl overflow-hidden hover:border-signal-teal/40 transition-colors ${!p.published ? "opacity-70" : ""}`}>
              <div className="h-24 bg-signal-bg relative">
                <img src={norm(p.img)} alt="" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} className="w-full h-full object-cover opacity-80" />
                <span className={`absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded-full ${p.status === "Live" ? "bg-signal-teal/20 text-signal-teal" : "bg-signal-bg/80 text-signal-mist"}`}>{p.status}</span>
                {!p.published && <span className="absolute top-2 right-2 text-[10px] font-mono px-2 py-0.5 rounded-full bg-signal-amber/20 text-signal-amber">Draft</span>}
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase" style={{ color: COLORS[cat(p.tag)] }}>{p.tag}</p>
                <h3 className="font-display font-semibold text-signal-fog truncate mt-0.5">{p.title}</h3>
                <p className="text-xs text-signal-mist mt-1 line-clamp-2">{p.short_desc}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-mono text-[10px] text-signal-mist">{p.stack.length} techs</span>
                  <div className="flex gap-3">
                    <button title="Featured" onClick={() => flag(p, "featured")} className="text-signal-mist hover:text-signal-amber transition-colors">
                      <Star size={15} className={p.featured ? "text-signal-amber fill-signal-amber" : ""} />
                    </button>
                    <button title={p.published ? "Hide (make draft)" : "Publish"} onClick={() => flag(p, "published")} className="text-signal-mist hover:text-signal-teal transition-colors">
                      {p.published ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button title="Edit" onClick={() => openEdit(p)} className="text-signal-mist hover:text-signal-teal transition-colors"><Pencil size={15} /></button>
                    <button title="Delete" onClick={() => remove(p.id)} className="text-signal-mist hover:text-red-400 transition-colors"><Trash2 size={15} /></button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {!shown.length && <p className="font-mono text-sm text-signal-mist">No projects found.</p>}
      </div>

      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setForm(null)} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="panel rounded-2xl p-5 sm:p-6 w-full max-w-lg max-h-[88vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-xl text-signal-fog">{form.id ? "Edit Project" : "New Project"}</h2>
                <button onClick={() => setForm(null)} className="text-signal-mist hover:text-signal-teal"><X size={20} /></button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="font-mono text-xs text-signal-mist">Project image (paste relative path)</label>
                  <div className="mt-1 flex items-center gap-3">
                    <div className="w-20 h-14 rounded bg-signal-bg border border-signal-line overflow-hidden shrink-0">
                      {form.img && <img src={norm(form.img)} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <input
                      value={form.img || ""}
                      onChange={(e) => setForm({ ...form, img: e.target.value })}
                      onPaste={(e) => { e.preventDefault(); setForm({ ...form, img: norm(e.clipboardData.getData("text")) }); }}
                      onBlur={(e) => setForm({ ...form, img: norm(e.target.value) })}
                      placeholder="public/projects/nexus_event.png"
                      className={inp + " !mt-0"}
                    />
                  </div>
                </div>
                {fields.map(([k, l]) => (
                  <div key={k}>
                    <label className="font-mono text-xs text-signal-mist">{l}</label>
                    <input value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inp} />
                  </div>
                ))}
                <div><label className="font-mono text-xs text-signal-mist">Full description</label><textarea rows={3} value={form.full_desc || ""} onChange={(e) => setForm({ ...form, full_desc: e.target.value })} className={inp} /></div>
                <div><label className="font-mono text-xs text-signal-mist">Tech stack (comma separated)</label><input value={form.stack || ""} onChange={(e) => setForm({ ...form, stack: e.target.value })} className={inp} /></div>
                <div><label className="font-mono text-xs text-signal-mist">Features (one per line)</label><textarea rows={3} value={form.features || ""} onChange={(e) => setForm({ ...form, features: e.target.value })} className={inp} /></div>
                <div>
                  <label className="font-mono text-xs text-signal-mist">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inp}><option>Completed</option><option>Live</option></select>
                </div>
                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="flex items-center gap-2 text-sm text-signal-fog cursor-pointer">
                    <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-teal-500" /> Featured
                  </label>
                  <label className="flex items-center gap-2 text-sm text-signal-fog cursor-pointer">
                    <input type="checkbox" checked={form.published !== false} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="accent-teal-500" /> Published
                  </label>
                </div>
              </div>
              <button onClick={save} disabled={saving} className="w-full mt-5 bg-signal-teal text-signal-bg font-mono text-sm font-medium py-2.5 rounded hover:bg-signal-teal/90 transition-colors disabled:opacity-50">{saving ? "Saving..." : "Save Project"}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
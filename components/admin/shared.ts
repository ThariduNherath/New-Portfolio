export type Project = {
  id: number; title: string; img: string; tag: string; short_desc: string; full_desc: string;
  stack: string[]; features: string[]; status: string; live_url: string; code_url: string;
  featured: boolean; published: boolean; sort_order: number;
};
export type Msg = { id: number; name: string; email: string; message: string; is_read: boolean; created_at: string };

export const cat = (t: string) => (/data/i.test(t) ? "Data Eng" : /full/i.test(t) ? "Full-Stack" : /front/i.test(t) ? "Frontend" : /back/i.test(t) ? "Backend" : "Other");
export const COLORS: Record<string, string> = { "Full-Stack": "#2DD4BF",  "Frontend": "#8B7CF6", "Backend": "#F472B6","Data Eng": "#F5A623", "Other": "#8A93A6" };

// "public/projects/a.png", "..\public\projects\a.png", "C:\...\public\projects\a.png" -> "/projects/a.png"
export const norm = (v: string) => {
  let p = (v || "").trim().replace(/^["']|["']$/g, "").replace(/\\/g, "/");
  if (!p || /^(https?:)?\/\//.test(p) || p.startsWith("/api/")) return p;
  p = p.replace(/^\/?(?:.*\/)?public\//, "/").replace(/^(\.\.?\/)+/, "");
  if (!p.startsWith("/")) p = "/" + p;
  try { p = encodeURI(decodeURI(p)); } catch {}
  return p;
};

export const inp = "mt-1 w-full bg-signal-bg border border-signal-line rounded px-3 py-2 text-sm text-signal-fog focus:outline-none focus:border-signal-teal";

// JSON request helper: alerts on failure, returns null
export async function api(url: string, method: string, body?: unknown) {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) { alert("Failed: " + (await r.text())); return null; }
  return r.json().catch(() => ({}));
}
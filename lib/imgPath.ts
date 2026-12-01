export function normImg(v: string) {
  let p = (v || "").trim().replace(/^["']|["']$/g, "").replace(/\\/g, "/");
  if (!p || /^(https?:)?\/\//.test(p) || p.startsWith("/api/")) return p;
  p = p.replace(/^\/?(?:.*\/)?public\//, "/").replace(/^(\.\.?\/)+/, "");
  if (!p.startsWith("/")) p = "/" + p;
  try { p = encodeURI(decodeURI(p)); } catch {}
  return p;
}
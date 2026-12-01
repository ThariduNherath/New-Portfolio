export function track(type: string, ref = "") {
  try {
    let v = localStorage.getItem("vid");
    if (!v) { v = crypto.randomUUID(); localStorage.setItem("vid", v); }
    const body = JSON.stringify({ type, ref, vid: v });
    fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {}
}
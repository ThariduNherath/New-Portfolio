import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";
const t = (v: unknown, n: number) => String(v || "").slice(0, n);

const parseUA = (s: string) => ({
  device: /ipad|tablet/i.test(s) ? "Tablet" : /mobi|android|iphone/i.test(s) ? "Mobile" : "Desktop",
  browser: /edg\//i.test(s) ? "Edge" : /opr\/|opera/i.test(s) ? "Opera" : /chrome|crios/i.test(s) ? "Chrome" : /firefox|fxios/i.test(s) ? "Firefox" : /safari/i.test(s) ? "Safari" : "Other",
  os: /windows/i.test(s) ? "Windows" : /iphone|ipad/i.test(s) ? "iOS" : /android/i.test(s) ? "Android" : /mac os/i.test(s) ? "macOS" : /linux/i.test(s) ? "Linux" : "Other",
});

const source = (ref: string, host: string) => {
  if (!ref) return "Direct";
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    if (h === host) return "Direct";
    return /linkedin|lnkd/.test(h) ? "LinkedIn" : /google/.test(h) ? "Google" : /github/.test(h) ? "GitHub"
      : /facebook|fb\./.test(h) ? "Facebook" : /^t\.co$|twitter|^x\.com$/.test(h) ? "X"
      : /whatsapp|wa\.me/.test(h) ? "WhatsApp" : h;
  } catch { return "Direct"; }
};

export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (b.type === "engage") {
      await sql`UPDATE events SET seconds = ${Math.min(Number(b.seconds) || 0, 86400)}, scroll = ${Math.min(Math.max(Number(b.scroll) || 0, 0), 100)}
        WHERE id = ${Number(b.id)} AND type = 'view' AND vid = ${t(b.vid, 60)}`;
      return NextResponse.json({ ok: true });
    }
    if (b.type !== "view" && b.type !== "project_click") return NextResponse.json({ ok: false }, { status: 400 });
    const h = req.headers;
    const u = parseUA(h.get("user-agent") || "");
    const country = h.get("x-vercel-ip-country") || null;
    let city = h.get("x-vercel-ip-city") || null;
    try { if (city) city = decodeURIComponent(city); } catch {}
    const isView = b.type === "view";
    const rows = await sql`
      INSERT INTO events (type, ref, path, country, city, device, browser, os, screen, lang, referrer, vid, is_returning)
      VALUES (${b.type}, ${t(b.ref, 120)}, ${t(b.path, 120)}, ${country}, ${city}, ${u.device}, ${u.browser}, ${u.os},
        ${t(b.screen, 20)}, ${t(b.lang, 20)}, ${isView ? source(t(b.referrer, 300), new URL(req.url).hostname) : null},
        ${isView ? t(b.ref, 60) : null}, ${isView ? !!b.returning : null})
      RETURNING id`;
    return NextResponse.json({ ok: true, id: rows[0].id });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";
const ALLOWED = ["about", "skills"];

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get("key") || "";
  if (!ALLOWED.includes(key)) return NextResponse.json({ value: null });
  try {
    const rows = await sql`SELECT value FROM settings WHERE key = ${key}`;
    return NextResponse.json({ value: rows[0]?.value ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ value: null });
  }
}

export async function PUT(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { key, value } = await req.json();
    const json = JSON.stringify(value);
    if (!ALLOWED.includes(key) || typeof value !== "object" || !value || json.length > 20000) {
      return NextResponse.json({ error: "Bad request" }, { status: 400 });
    }
    await sql`
      INSERT INTO settings (key, value) VALUES (${key}, ${json}::jsonb)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
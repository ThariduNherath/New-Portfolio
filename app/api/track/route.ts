import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { type, ref } = await req.json();
    if (type !== "view" && type !== "project_click") return NextResponse.json({ ok: false }, { status: 400 });
    await sql`INSERT INTO events (type, ref) VALUES (${type}, ${String(ref || "").slice(0, 120)})`;
  } catch {}
  return NextResponse.json({ ok: true });
}
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

// Public: serves the CV (falls back to /resume.pdf in /public if none uploaded)
export async function GET(req: Request) {
  const info = new URL(req.url).searchParams.get("info");
  try {
    if (info) {
      const r = await sql`SELECT name, updated_at FROM resume WHERE id = 1 AND data IS NOT NULL`;
      return NextResponse.json(r[0] ?? null, { headers: { "Cache-Control": "no-store" } });
    }
    const rows = await sql`SELECT encode(data, 'base64') AS b64 FROM resume WHERE id = 1 AND data IS NOT NULL`;
    if (rows.length) {
      return new Response(Buffer.from(rows[0].b64, "base64"), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'inline; filename="Tharidu-CV.pdf"',
          "Cache-Control": "no-store",
        },
      });
    }
  } catch {}
  return NextResponse.redirect(new URL("/resume.pdf", req.url));
}

export async function POST(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const file = (await req.formData()).get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
    if (file.type !== "application/pdf") return NextResponse.json({ error: "PDF only" }, { status: 400 });
    if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Max 4MB" }, { status: 413 });
    const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    await sql`
      INSERT INTO resume (id, data, name, updated_at) VALUES (1, decode(${b64}, 'base64'), ${file.name}, now())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, name = EXCLUDED.name, updated_at = now()`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
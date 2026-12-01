import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";
import { normImg } from "@/lib/imgPath";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await sql`SELECT * FROM certificates ORDER BY sort_order DESC, id DESC`;
    return NextResponse.json(rows.map((r: any) => ({ ...r, img: normImg(r.img) })), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    const title = String(b.title || "").trim().slice(0, 150);
    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const skills = (Array.isArray(b.skills) ? b.skills : []).map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 20);
    const rows = await sql`
      INSERT INTO certificates (title, issuer, issued, description, credential_url, img, skills, sort_order)
      VALUES (${title}, ${String(b.issuer || "").slice(0, 150)}, ${String(b.issued || "").slice(0, 40)}, ${String(b.description || "").slice(0, 3000)},
        ${String(b.credential_url || "").slice(0, 500)}, ${normImg(String(b.img || ""))}, ${skills},
        (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM certificates))
      RETURNING *`;
    return NextResponse.json(rows[0]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
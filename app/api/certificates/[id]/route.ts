import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";
import { normImg } from "@/lib/imgPath";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ id: string }> };
const deny = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function PUT(req: Request, { params }: P) {
  if (!(await requireAuth())) return deny();
  try {
    const b = await req.json();
    const id = Number((await params).id);
    const title = String(b.title || "").trim().slice(0, 150);
    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
    const skills = (Array.isArray(b.skills) ? b.skills : []).map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 20);
    const rows = await sql`
      UPDATE certificates SET title = ${title}, issuer = ${String(b.issuer || "").slice(0, 150)}, issued = ${String(b.issued || "").slice(0, 40)},
        description = ${String(b.description || "").slice(0, 3000)}, credential_url = ${String(b.credential_url || "").slice(0, 500)},
        img = ${normImg(String(b.img || ""))}, skills = ${skills}
      WHERE id = ${id} RETURNING *`;
    return NextResponse.json(rows[0]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: P) {
  if (!(await requireAuth())) return deny();
  try {
    await sql`DELETE FROM certificates WHERE id = ${Number((await params).id)}`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
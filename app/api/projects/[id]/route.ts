import { NextResponse } from "next/server";
import { sql, descCol } from "@/lib/db";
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
    const img = normImg(b.img);
    const d = b.short_desc ?? b.desc ?? "";
    const featured = !!b.featured;
    const published = b.published !== false;
    const rows =
      (await descCol()) === "short_desc"
        ? await sql`
            UPDATE projects SET title = ${b.title}, img = ${img}, tag = ${b.tag}, short_desc = ${d}, full_desc = ${b.full_desc},
              stack = ${b.stack}, features = ${b.features}, status = ${b.status}, live_url = ${b.live_url}, code_url = ${b.code_url},
              featured = ${featured}, published = ${published}
            WHERE id = ${id} RETURNING *`
        : await sql`
            UPDATE projects SET title = ${b.title}, img = ${img}, tag = ${b.tag}, "desc" = ${d}, full_desc = ${b.full_desc},
              stack = ${b.stack}, features = ${b.features}, status = ${b.status}, live_url = ${b.live_url}, code_url = ${b.code_url},
              featured = ${featured}, published = ${published}
            WHERE id = ${id} RETURNING *`;
    return NextResponse.json(rows[0]);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// Quick toggles: { featured: boolean } and/or { published: boolean }
export async function PATCH(req: Request, { params }: P) {
  if (!(await requireAuth())) return deny();
  try {
    const b = await req.json();
    const id = Number((await params).id);
    const f = typeof b.featured === "boolean" ? b.featured : null;
    const p = typeof b.published === "boolean" ? b.published : null;
    await sql`
      UPDATE projects SET featured = COALESCE(${f}::boolean, featured), published = COALESCE(${p}::boolean, published)
      WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: P) {
  if (!(await requireAuth())) return deny();
  try {
    const id = Number((await params).id);
    await sql`DELETE FROM projects WHERE id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
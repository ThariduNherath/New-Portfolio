import { NextResponse } from "next/server";
import { sql, descCol } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";
import { normImg } from "@/lib/imgPath";

export const dynamic = "force-dynamic";

const shape = (r: any) => ({
  ...r,
  img: normImg(r.img),
  short_desc: r.short_desc ?? r.desc ?? "",
  desc: r.desc ?? r.short_desc ?? "",
});

export async function GET(req: Request) {
  const all = new URL(req.url).searchParams.get("all") === "1" && !!(await requireAuth());
  const rows = all
    ? await sql`SELECT * FROM projects ORDER BY sort_order ASC, id ASC`
    : await sql`SELECT * FROM projects WHERE published = true ORDER BY featured DESC, sort_order ASC, id ASC`;
  return NextResponse.json(rows.map(shape), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await req.json();
    const img = normImg(b.img);
    const d = b.short_desc ?? b.desc ?? "";
    const featured = !!b.featured;
    const published = b.published !== false;
    const rows =
      (await descCol()) === "short_desc"
        ? await sql`
            INSERT INTO projects (title, img, tag, short_desc, full_desc, stack, features, status, live_url, code_url, featured, published, sort_order)
            VALUES (${b.title}, ${img}, ${b.tag}, ${d}, ${b.full_desc}, ${b.stack}, ${b.features}, ${b.status}, ${b.live_url}, ${b.code_url}, ${featured}, ${published}, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM projects))
            RETURNING *`
        : await sql`
            INSERT INTO projects (title, img, tag, "desc", full_desc, stack, features, status, live_url, code_url, featured, published, sort_order)
            VALUES (${b.title}, ${img}, ${b.tag}, ${d}, ${b.full_desc}, ${b.stack}, ${b.features}, ${b.status}, ${b.live_url}, ${b.code_url}, ${featured}, ${published}, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM projects))
            RETURNING *`;
    return NextResponse.json(shape(rows[0]));
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
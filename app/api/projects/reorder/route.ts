import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { ids } = await req.json();
    if (!Array.isArray(ids) || !ids.length || !ids.every((n: unknown) => Number.isInteger(n))) {
      return NextResponse.json({ error: "Bad ids" }, { status: 400 });
    }
    await sql`
      UPDATE projects p SET sort_order = v.ord
      FROM unnest(${ids}::int[]) WITH ORDINALITY AS v(id, ord)
      WHERE p.id = v.id`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
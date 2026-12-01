import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";
const deny = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

// Public: the contact form saves a copy here
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const name = String(b.name || "").trim().slice(0, 100);
    const email = String(b.email || "").trim().slice(0, 150);
    const message = String(b.message || "").trim().slice(0, 5000);
    if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }
    const recent = await sql`SELECT COUNT(*)::int AS n FROM messages WHERE email = ${email} AND created_at > now() - interval '1 hour'`;
    if (recent[0].n >= 5) return NextResponse.json({ error: "Too many messages" }, { status: 429 });
    await sql`INSERT INTO messages (name, email, message) VALUES (${name}, ${email}, ${message})`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function GET() {
  if (!(await requireAuth())) return deny();
  const rows = await sql`SELECT * FROM messages ORDER BY created_at DESC LIMIT 200`;
  return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: Request) {
  if (!(await requireAuth())) return deny();
  const { id, is_read } = await req.json();
  await sql`UPDATE messages SET is_read = ${!!is_read} WHERE id = ${Number(id)}`;
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await requireAuth())) return deny();
  const id = Number(new URL(req.url).searchParams.get("id"));
  await sql`DELETE FROM messages WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
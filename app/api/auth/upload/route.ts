import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export async function POST(req: Request) {
  const auth = await requireAuth();
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Max 4MB" }, { status: 413 });

  const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const rows = await sql`
    INSERT INTO images (data, mime) VALUES (decode(${b64}, 'base64'), ${file.type || "image/jpeg"})
    RETURNING id`;
  return NextResponse.json({ url: `/api/images/${rows[0].id}` });
}
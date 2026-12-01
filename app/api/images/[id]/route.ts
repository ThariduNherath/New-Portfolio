import { sql } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const rows = await sql`SELECT encode(data, 'base64') AS b64, mime FROM images WHERE id = ${id}`;
  if (!rows.length) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(rows[0].b64, "base64"), {
    headers: {
      "Content-Type": rows[0].mime,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
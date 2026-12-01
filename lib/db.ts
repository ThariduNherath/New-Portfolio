import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

// Works whether the description column is named short_desc or "desc"
let col: "short_desc" | "desc" | null = null;
export async function descCol() {
  if (col) return col;
  const r = await sql`SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'short_desc'`;
  col = r.length ? "short_desc" : "desc";
  return col;
}
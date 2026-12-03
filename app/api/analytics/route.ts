import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/requireAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAuth())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const totals = await sql`
      SELECT
        COUNT(*) FILTER (WHERE type = 'view' AND day >= CURRENT_DATE - 29)::int AS views30,
        COUNT(DISTINCT ref) FILTER (WHERE type = 'view' AND day >= CURRENT_DATE - 29)::int AS visitors30,
        COUNT(*) FILTER (WHERE type = 'view')::int AS views_all,
        COUNT(*) FILTER (WHERE type = 'project_click')::int AS clicks_all
      FROM events`;
    const series = await sql`
      SELECT to_char(d, 'DD Mon') AS day, COALESCE(v.views, 0)::int AS views, COALESCE(v.uniq, 0)::int AS uniq
      FROM generate_series(CURRENT_DATE - 13, CURRENT_DATE, interval '1 day') AS d
      LEFT JOIN (
        SELECT day, COUNT(*) AS views, COUNT(DISTINCT ref) AS uniq FROM events WHERE type = 'view' GROUP BY day
      ) v ON v.day = d::date
      ORDER BY d`;
    const top = await sql`
      SELECT ref, COUNT(*)::int AS clicks FROM events WHERE type = 'project_click' GROUP BY ref ORDER BY clicks DESC LIMIT 5`;
    const [recent, countries, devices, browsers, oses, sources, extra] = await Promise.all([
      sql`SELECT created_at, type, ref, path, country, city, device, browser, os, screen, lang, referrer, is_returning, seconds, scroll
          FROM events ORDER BY created_at DESC LIMIT 30`,
      sql`SELECT country AS k, COUNT(*)::int AS n FROM events WHERE type='view' AND country IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 8`,
      sql`SELECT device AS k, COUNT(*)::int AS n FROM events WHERE type='view' AND device IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 8`,
      sql`SELECT browser AS k, COUNT(*)::int AS n FROM events WHERE type='view' AND browser IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 8`,
      sql`SELECT os AS k, COUNT(*)::int AS n FROM events WHERE type='view' AND os IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 8`,
      sql`SELECT referrer AS k, COUNT(*)::int AS n FROM events WHERE type='view' AND referrer IS NOT NULL GROUP BY 1 ORDER BY n DESC LIMIT 8`,
      sql`SELECT COUNT(*) FILTER (WHERE is_returning)::int AS ret, COUNT(*) FILTER (WHERE is_returning IS NOT NULL)::int AS total,
            COALESCE(AVG(seconds) FILTER (WHERE seconds > 0), 0)::int AS avg_sec,
            COALESCE(AVG(scroll) FILTER (WHERE scroll IS NOT NULL), 0)::int AS avg_scroll
          FROM events WHERE type='view'`,
    ]);
    return NextResponse.json(
      { ...totals[0], series, top, recent, countries, devices, browsers, oses, sources, ...extra[0] },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
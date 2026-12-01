import { NextResponse } from "next/server";
import { readdir } from "fs/promises";
import path from "path";
import { requireAuth } from "@/lib/requireAuth";

export async function GET() {
  if (!(await requireAuth())) return NextResponse.json([], { status: 401 });
  try {
    const files = await readdir(path.join(process.cwd(), "public", "projects"));
    return NextResponse.json(
      files.filter((f) => /\.(png|jpe?g|webp|gif|svg)$/i.test(f)).map((f) => `/projects/${encodeURI(f)}`)
    );
  } catch {
    return NextResponse.json([]);
  }
}
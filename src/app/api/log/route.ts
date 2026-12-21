import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Records usage events (copy, download). This is the dose-response data.
export async function POST(req: Request) {
  try {
    const { code, event, meta } = await req.json();
    if (!/^\d{6}$/.test(code ?? "")) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }
    const allowed = ["copy_caption", "copy_description", "download_poster"];
    if (!allowed.includes(event)) {
      return NextResponse.json({ error: "Unknown event" }, { status: 400 });
    }

    const db = getSql();
    if (!db) return NextResponse.json({ ok: true, preview: true });

    await ensureSchema(db);
    await db`insert into events (code, event, meta) values (${code}, ${event}, ${meta ? JSON.stringify(meta) : null})`;

    // Mark the matching generation as copied, for the dose-response analysis.
    if (event === "copy_caption" && meta?.generationId) {
      await db`update generations set copied = true where id = ${meta.generationId}`;
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

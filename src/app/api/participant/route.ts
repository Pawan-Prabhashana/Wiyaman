import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Register or look up a participant by their 6-digit code.
export async function POST(req: Request) {
  try {
    const { code, businessName, category } = await req.json();

    if (!/^\d{6}$/.test(code ?? "")) {
      return NextResponse.json({ error: "Code must be 6 digits" }, { status: 400 });
    }
    if (!businessName || !category) {
      return NextResponse.json({ error: "Missing business name or category" }, { status: 400 });
    }

    const db = getSql();
    if (!db) {
      // Preview mode, no database. Let the seller through with a default arm.
      return NextResponse.json({
        participant: { code, business_name: businessName, category, arm: "A" },
        preview: true,
      });
    }

    await ensureSchema(db);
    await db`
      insert into participants (code, business_name, category)
      values (${code}, ${businessName}, ${category})
      on conflict (code) do nothing
    `;
    await db`insert into events (code, event) values (${code}, 'login')`;

    const rows = await db`select code, business_name, category, arm from participants where code = ${code}`;
    return NextResponse.json({ participant: rows[0] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";
import { generate } from "@/lib/llm";
import type { GenerateInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const code: string = body.code;
    if (!/^\d{6}$/.test(code ?? "")) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const input: GenerateInput = {
      type: body.type === "fix" ? "fix" : "post",
      product: String(body.product ?? "").slice(0, 200),
      price: body.price ? String(body.price).slice(0, 60) : undefined,
      deliveryArea: body.deliveryArea ? String(body.deliveryArea).slice(0, 80) : undefined,
      details: Array.isArray(body.details) ? body.details.slice(0, 8).map(String) : undefined,
      occasion: body.occasion ? String(body.occasion).slice(0, 60) : undefined,
      category: body.category ?? "other",
      tone: ["default", "shorter", "friendlier"].includes(body.tone) ? body.tone : "default",
      draft: body.draft ? String(body.draft).slice(0, 2000) : undefined,
    };

    if (input.type === "post" && !input.product) {
      return NextResponse.json({ error: "Product is required" }, { status: 400 });
    }

    const out = await generate(input);

    const db = getSql();
    if (!db) {
      // Preview mode, no database. Return a client-side id so the UI still works.
      return NextResponse.json({ id: crypto.randomUUID(), ...out });
    }

    await ensureSchema(db);
    const rows = await db`
      insert into generations (code, type, input, caption, description, tone, parent_id)
      values (${code}, ${input.type}, ${JSON.stringify(input)}, ${out.caption}, ${out.description},
              ${input.tone}, ${body.parentId ?? null})
      returning id
    `;

    return NextResponse.json({ id: rows[0].id, ...out });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}

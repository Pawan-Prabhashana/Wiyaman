import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// THROWAWAY diagnostic route. Generates poster images with Gemini to test whether
// the model can render Sinhala text correctly. Delete after the experiment.

const BASE = "https://generativelanguage.googleapis.com/v1beta";

function imgResponse(b64: string) {
  const buf = Buffer.from(b64, "base64");
  return new NextResponse(buf, {
    headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
  });
}

export async function GET(req: Request) {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key) return NextResponse.json({ error: "GEMINI_API_KEY not set" }, { status: 500 });

  const url = new URL(req.url);
  const mode = url.searchParams.get("mode") || "list";
  const model = url.searchParams.get("model") || "";
  const kind = url.searchParams.get("kind") || "gc"; // gc = generateContent, imagen = predict
  const rm = url.searchParams.get("rm") || "textimage"; // textimage | image | none
  const product = url.searchParams.get("product") || "වට්ටලප්පන්";
  const price = url.searchParams.get("price") || "රු. 350";

  try {
    if (mode === "list") {
      const r = await fetch(`${BASE}/models?key=${key}&pageSize=1000`);
      const d = await r.json();
      const models = (d.models || []).map((m: any) => ({
        name: m.name,
        methods: m.supportedGenerationMethods,
      }));
      return NextResponse.json({ count: models.length, models });
    }

    if (!model) return NextResponse.json({ error: "pass ?model=" }, { status: 400 });

    const prompt =
      mode === "bg"
        ? `Professional product-photography background for a Sri Lankan homemade ${product} advertisement poster. Warm appetizing natural light, rustic wooden table, soft bokeh, subtle local decorative touches. Absolutely no text, no words, no letters, no numbers anywhere. Square 1:1 with clean empty space in the middle for text to be placed later.`
        : `Create a complete professional square (1:1) Facebook marketing poster for a Sri Lankan homemade product. The poster MUST display this exact Sinhala text, spelled correctly and clearly legible: product name "${product}"; price "${price}"; and the call to action "ඇණවුම් කිරීමට Inbox එකට message කරන්න". Warm, appetizing, high-quality realistic style.`;

    if (kind === "imagen") {
      const r = await fetch(`${BASE}/models/${model}:predict?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1, aspectRatio: "1:1" },
        }),
      });
      const t = await r.text();
      if (!r.ok) return new NextResponse(t, { status: r.status });
      const d = JSON.parse(t);
      const b64 = d.predictions?.[0]?.bytesBase64Encoded;
      if (!b64) return NextResponse.json({ error: "no image in response", raw: d });
      return imgResponse(b64);
    }

    const generationConfig =
      rm === "none" ? undefined : { responseModalities: rm === "image" ? ["IMAGE"] : ["TEXT", "IMAGE"] };

    const r = await fetch(`${BASE}/models/${model}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        ...(generationConfig ? { generationConfig } : {}),
      }),
    });
    const t = await r.text();
    if (!r.ok) return new NextResponse(t, { status: r.status });
    const d = JSON.parse(t);
    const parts = d.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p: any) => p.inlineData?.data || p.inline_data?.data);
    const b64 = imgPart?.inlineData?.data || imgPart?.inline_data?.data;
    if (!b64) return NextResponse.json({ error: "no image part", raw: d });
    return imgResponse(b64);
  } catch (e: any) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}

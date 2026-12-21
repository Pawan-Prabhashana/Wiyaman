import type { GenerateInput, GenerateOutput } from "./types";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";

// Provider-agnostic generation. Swap the winner of the blind rating by changing
// LLM_PROVIDER in the environment. The app runs fully on "mock" with no API key.

export async function generate(input: GenerateInput): Promise<GenerateOutput> {
  const provider = (process.env.LLM_PROVIDER || "mock").toLowerCase();
  if (provider === "openai") return viaOpenAI(input);
  if (provider === "gemini") return viaGemini(input);
  return viaMock(input);
}

function parseJson(text: string): GenerateOutput {
  // Models sometimes wrap JSON in ```json fences. Strip them, then parse.
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const slice = start >= 0 && end >= 0 ? cleaned.slice(start, end + 1) : cleaned;
  const obj = JSON.parse(slice);
  return { caption: String(obj.caption ?? ""), description: String(obj.description ?? "") };
}

async function viaOpenAI(input: GenerateInput): Promise<GenerateOutput> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(input) },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJson(data.choices?.[0]?.message?.content ?? "");
}

async function viaGemini(input: GenerateInput): Promise<GenerateOutput> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const model = process.env.GEMINI_MODEL || "gemini-3.7-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(input) }] }],
        generationConfig: { temperature: 0.8, responseMimeType: "application/json" },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJson(data.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
}

// Returns realistic Sinhala content from the inputs, so the whole app is testable
// before any key is added. Not a language model, just templated text.
async function viaMock(input: GenerateInput): Promise<GenerateOutput> {
  await new Promise((r) => setTimeout(r, 600)); // mimic network latency
  const name = input.product || "නිෂ්පාදනය";
  const price = input.price ? `\n💰 මිල: ${input.price}` : "";
  const delivery = input.deliveryArea ? `\n🛵 ${input.deliveryArea} delivery කරනවා` : "";
  const extras = input.details && input.details.length ? `\n✨ ${input.details.join(", ")}` : "";
  const occasion = input.occasion ? ` ${input.occasion} සඳහා විශේෂයි!` : "";

  if (input.type === "fix") {
    const base = input.draft || name;
    return {
      caption: `අපේ ගෙදරම හදන ${name} 😍${occasion}\n\n${base.trim()}\n\n📩 Order කරන්න inbox එකට message කරන්න.`,
      description: `ගෙදරදීම ආදරෙන් හදන ${name}. නැවුම්, විශ්වාසවන්ත.`,
    };
  }

  return {
    caption:
      `ගෙදර හදන රසම රස ${name} දැන් ඔයාලටත් order කරන්න පුළුවන් 😍${occasion}` +
      `${price}${delivery}${extras}` +
      `\n\n📩 Order කරන්න inbox එකට message කරන්න. ❤️`,
    description: `ගෙදරදීම ආදරෙන් හදන ${name}.${input.price ? ` මිල ${input.price}.` : ""} නැවුම් අමුද්‍රව්‍යවලින් පමණයි.`,
  };
}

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
  return {
    caption: sinhalaOnly(String(obj.caption ?? "")),
    description: sinhalaOnly(String(obj.description ?? "")),
    tagline: sinhalaOnly(String(obj.tagline ?? "")),
  };
}

// Strips stray characters from other Indic / Southeast-Asian scripts that a model
// can occasionally emit mid-sentence (a Khmer or Tamil token, say), while leaving
// Sinhala, Latin, digits, punctuation and emoji untouched.
function sinhalaOnly(s: string): string {
  const wrongScript = /[\u0900-\u0D7F\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF]/g;
  return s
    .replace(wrongScript, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/ +([,.!?])/g, "$1")
    .trim();
}

// Posts JSON and retries transient failures (503 overloaded, 429 rate limit, 500)
// with exponential backoff. These are common on free tiers and must not surface
// to the seller as a failure.
async function postWithRetry(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  retries = 3
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
    } catch (e) {
      if (attempt === retries) throw e;
      await sleep(500 * 2 ** attempt);
      continue;
    }
    if (res.ok || ![429, 500, 503].includes(res.status) || attempt === retries) return res;
    await sleep(500 * 2 ** attempt);
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function viaOpenAI(input: GenerateInput): Promise<GenerateOutput> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set");
  const res = await postWithRetry(
    "https://api.openai.com/v1/chat/completions",
    { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    {
      model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(input) },
      ],
      temperature: 0.8,
      response_format: { type: "json_object" },
    }
  );
  if (!res.ok) throw new Error(`OpenAI error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return parseJson(data.choices?.[0]?.message?.content ?? "");
}

async function viaGemini(input: GenerateInput): Promise<GenerateOutput> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const res = await postWithRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    { "Content-Type": "application/json" },
    {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(input) }] }],
      generationConfig: { temperature: 0.8, responseMimeType: "application/json" },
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
      tagline: `නැවුම් ${name}`,
    };
  }

  return {
    caption:
      `ගෙදර හදන රසම රස ${name} දැන් ඔයාලටත් order කරන්න පුළුවන් 😍${occasion}` +
      `${price}${delivery}${extras}` +
      `\n\n📩 Order කරන්න inbox එකට message කරන්න. ❤️`,
    description: `ගෙදරදීම ආදරෙන් හදන ${name}.${input.price ? ` මිල ${input.price}.` : ""} නැවුම් අමුද්‍රව්‍යවලින් පමණයි.`,
    tagline: `ගෙදර හදන ${name}`,
  };
}

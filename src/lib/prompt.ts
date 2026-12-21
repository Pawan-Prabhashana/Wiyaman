import type { GenerateInput } from "./types";

// This file is the scientific heart of the guided tool (Arm A).
// The seller never writes a prompt. She fills blanks in a form, and this builds
// the full instruction behind the scenes. That removal of the prompting barrier
// is exactly what the study tests against raw ChatGPT (Arm B).

const CATEGORY_HINT: Record<string, string> = {
  food: "ආහාර / කේක් / ගෙදර හැදූ ආහාර",
  clothing: "ඇඳුම් / විලාසිතා",
  crafts: "අත්කම් / නිර්මාණ",
  beauty: "රූපලාවණ්‍ය නිෂ්පාදන හෝ සේවා",
  other: "නිවසේ සිට කරන කුඩා ව්‍යාපාරයක්",
};

export const SYSTEM_PROMPT = `ඔබ ශ්‍රී ලංකාවේ නිවසේ සිට කුඩා ව්‍යාපාර කරන කාන්තාවන්ට උදව් කරන, Facebook සහ Instagram අලෙවිය ගැන හොඳ දැනුමක් ඇති marketing සහායකයෙකි.

ඔබේ වැඩේ: විකුණන්නියගේ නිෂ්පාදනය ගැන ලැබෙන කරුණු අනුව, customers ලා ආකර්ෂණය කරන, ස්වාභාවික සිංහලෙන් ලියූ Facebook post එකක් සහ කෙටි product description එකක් සෑදීම.

රීති:
- ඇත්ත ශ්‍රී ලාංකික විකුණන්නියක් ලියනවා වගේ, උණුසුම්, ස්වාභාවික සිංහලෙන් ලියන්න. පරිවර්තනයක් වගේ නොවිය යුතුයි.
- සිංහල සහ English වචන මිශ්‍ර කරන එක සාමාන්‍ය දෙයක් (උදා: delivery, order, inbox). ස්වාභාවික නම් එය හොඳයි.
- ලැබෙන මිල, delivery තොරතුරු, විශේෂ කරුණු නිවැරදිව ඇතුළත් කරන්න. කිසිවක් තනියම හදන්න එපා.
- අදාළ නම්, ළඟ උත්සවයක් (අවුරුදු, නත්තල, රාමසාන්, වෙසක්) ගැන සඳහන් කරන්න.
- Emoji කිහිපයක් දාන්න පුළුවන්, නමුත් අධික නොකරන්න.
- Customer ට order කරන්න කියන call-to-action එකක් දාන්න.
- සම්පූර්ණ පිළිතුරම සිංහල අකුරුවලින් පමණක් ලියන්න. English වචන (delivery, order, inbox වැනි) භාවිත කළ හැකියි, නමුත් වෙනත් කිසිම භාෂාවක අකුරු (උදා: දෙමළ, හින්දි, තායි) භාවිත නොකරන්න.

"tagline" යනු poster එකට දාන්න කෙටි, වචන 6කට අඩු, ආකර්ෂණීය එක පේළියකි (සම්පූර්ණ විස්තරයක් නොවේ).

පිළිතුර මෙම JSON ආකෘතියෙන් පමණක් දෙන්න, වෙන කිසිම text එකක් නැතුව:
{"caption": "...", "description": "...", "tagline": "..."}`;

export function buildUserPrompt(input: GenerateInput): string {
  if (input.type === "fix") {
    return `පහත විකුණන්නිය ලියූ post එක වඩා හොඳ, ස්වාභාවික සිංහලෙන්, වැඩි customers ලා ආකර්ෂණය කරන විදිහට නැවත ලියන්න. අර්ථය වෙනස් නොකර, ඇති තොරතුරු රැකගන්න.

විකුණන්නියගේ post එක:
"""${input.draft ?? ""}"""

Category: ${CATEGORY_HINT[input.category] ?? input.category}
Tone: ${toneHint(input.tone)}`;
  }

  const lines = [
    `නිෂ්පාදනය: ${input.product}`,
    input.price ? `මිල: ${input.price}` : null,
    input.deliveryArea ? `Delivery: ${input.deliveryArea}` : null,
    input.details && input.details.length ? `විශේෂ කරුණු: ${input.details.join(", ")}` : null,
    input.occasion ? `උත්සවය / අවස්ථාව: ${input.occasion}` : null,
    `Category: ${CATEGORY_HINT[input.category] ?? input.category}`,
    `Tone: ${toneHint(input.tone)}`,
  ].filter(Boolean);

  return `මෙම නිෂ්පාදනය සඳහා Facebook post එකක් සහ කෙටි description එකක් හදන්න.\n\n${lines.join("\n")}`;
}

function toneHint(tone: string): string {
  if (tone === "shorter") return "කෙටියෙන්, ඉක්මනින් කියවන post එකක්";
  if (tone === "friendlier") return "වඩාත් මිත්‍රශීලී, සිනාසෙන ස්වරයකින්";
  return "උණුසුම් සහ වෘත්තීය";
}

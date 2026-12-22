"use client";

import { useState } from "react";

// THROWAWAY diagnostic page to compare AI poster approaches. Delete after use.
export default function PosterLab() {
  const [product, setProduct] = useState("වට්ටලප්පන්");
  const [model, setModel] = useState("");
  const [kind, setKind] = useState("gc");
  const [rm, setRm] = useState("textimage");
  const [list, setList] = useState("");
  const [bust, setBust] = useState(0);

  const q = (mode: string) =>
    `/api/poster-image?mode=${mode}&model=${encodeURIComponent(model)}&kind=${kind}&rm=${rm}&product=${encodeURIComponent(
      product
    )}&t=${bust}`;

  async function listModels() {
    setList("loading...");
    try {
      const r = await fetch(q("list"));
      const text = await r.text();
      try {
        const d = JSON.parse(text);
        const imgish = (d.models || []).filter((m: any) =>
          (m.methods || []).some((x: string) => /predict|generateContent/i.test(x)) &&
          /image|imagen|flash/i.test(m.name)
        );
        setList(JSON.stringify({ imageCandidates: imgish, all: d.models }, null, 2));
      } catch {
        setList(text);
      }
    } catch (e: any) {
      setList(String(e?.message || e));
    }
  }

  return (
    <main style={{ padding: 20, fontFamily: "system-ui", maxWidth: 940, margin: "0 auto" }}>
      <h1 style={{ fontWeight: 700, fontSize: 22 }}>Poster lab (throwaway)</h1>
      <p style={{ color: "#666", fontSize: 14 }}>
        Tests whether Gemini can render Sinhala text inside a generated image.
      </p>

      <div style={{ display: "grid", gap: 10, margin: "14px 0" }}>
        <label>Product <input value={product} onChange={(e) => setProduct(e.target.value)} style={inp} /></label>
        <label>Model <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="run List models first" style={{ ...inp, minWidth: 320 }} /></label>
        <label>
          API kind{" "}
          <select value={kind} onChange={(e) => setKind(e.target.value)} style={inp}>
            <option value="gc">generateContent</option>
            <option value="imagen">imagen :predict</option>
          </select>
        </label>
        <label>
          responseModalities{" "}
          <select value={rm} onChange={(e) => setRm(e.target.value)} style={inp}>
            <option value="textimage">TEXT+IMAGE</option>
            <option value="image">IMAGE</option>
            <option value="none">none</option>
          </select>
        </label>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={listModels} style={btn}>List models</button>
        <button onClick={() => setBust(Date.now())} style={btn} disabled={!model}>Generate posters</button>
      </div>

      {list && (
        <pre style={{ whiteSpace: "pre-wrap", background: "#f4f4f4", padding: 12, marginTop: 14, fontSize: 12, maxHeight: 320, overflow: "auto" }}>
          {list}
        </pre>
      )}

      {bust > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 18 }}>
          <figure style={{ margin: 0 }}>
            <figcaption style={cap}>1. Pure Gemini — model draws the Sinhala itself</figcaption>
            <img src={q("pure")} alt="pure gemini poster" style={img} />
            <a href={q("pure")} target="_blank" style={link}>open / see error</a>
          </figure>
          <figure style={{ margin: 0 }}>
            <figcaption style={cap}>2. Gemini background only — text would be added by us</figcaption>
            <img src={q("bg")} alt="gemini background" style={img} />
            <a href={q("bg")} target="_blank" style={link}>open / see error</a>
          </figure>
        </div>
      )}
    </main>
  );
}

const inp: React.CSSProperties = { border: "1px solid #ccc", borderRadius: 8, padding: "6px 10px", marginLeft: 8 };
const btn: React.CSSProperties = { background: "#6B3E1D", color: "#fff", border: 0, borderRadius: 10, padding: "8px 16px", fontWeight: 700, cursor: "pointer" };
const cap: React.CSSProperties = { fontSize: 13, fontWeight: 600, margin: "0 0 6px" };
const img: React.CSSProperties = { width: "100%", border: "1px solid #e3d5c5", borderRadius: 12, background: "#faf6f0", minHeight: 140, display: "block" };
const link: React.CSSProperties = { fontSize: 12, color: "#6B3E1D", display: "inline-block", marginTop: 6 };

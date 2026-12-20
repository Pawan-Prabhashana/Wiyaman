"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";

export type PosterProps = {
  businessName: string;
  product: string;
  tagline: string;
  price?: string;
  deliveryArea?: string;
  leadTime?: string;
  onDownloaded?: () => void;
};

// Renders the promotional poster at a true 1080x1080, shown scaled to fit the phone,
// and exports it to PNG using the phone browser's own Sinhala text shaping.
export default function Poster(props: PosterProps) {
  const posterRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function measure() {
      if (frameRef.current) setScale(frameRef.current.clientWidth / 1080);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  async function download() {
    if (!posterRef.current) return;
    setBusy(true);
    try {
      await (document as any).fonts?.ready;
      const dataUrl = await toPng(posterRef.current, {
        width: 1080,
        height: 1080,
        pixelRatio: 2,
        cacheBust: true,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${props.product || "poster"}.png`;
      a.click();
      props.onDownloaded?.();
    } catch (e) {
      console.error(e);
      alert("Poster එක save කිරීමේ දෝෂයක්. නැවත උත්සාහ කරන්න.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div ref={frameRef} className="overflow-hidden rounded-2xl" style={{ height: 1080 * scale }}>
        <div
          ref={posterRef}
          style={{
            width: 1080,
            height: 1080,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background: "linear-gradient(160deg,#FFF6EC 0%,#FBE3CB 55%,#F6D3B4 100%)",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "52px 64px 150px",
            boxSizing: "border-box",
          }}
        >
          <div style={pillTop}>ගෙදර හදන · Homemade</div>
          <div style={hero}>
            <svg width="300" height="300" viewBox="0 0 300 300">
              <ellipse cx="150" cy="250" rx="120" ry="20" fill="#EAD7C2" />
              <rect x="55" y="150" width="190" height="95" rx="14" fill="#C98A52" />
              <rect x="55" y="150" width="190" height="30" fill="#B5733C" />
              <path
                d="M55 150 q10 -30 28 0 q18 -30 36 0 q18 -30 36 0 q18 -30 36 0 q14 -24 26 0 l0 10 l-162 0 z"
                fill="#F6E7D4"
              />
              <rect x="146" y="92" width="8" height="42" fill="#D4572A" />
              <circle cx="150" cy="86" r="14" fill="#C0392B" />
            </svg>
          </div>
          <div style={title}>{props.product}</div>
          {props.tagline && <div style={sub}>{props.tagline}</div>}
          {props.price && <div style={pricePill}>{props.price}</div>}
          <div style={rows}>
            {props.deliveryArea && (
              <div style={row}>
                <span style={dot} />
                {props.deliveryArea} ඩිලිවරි පහසුකම් ඇත
              </div>
            )}
            {props.leadTime && (
              <div style={row}>
                <span style={dot} />
                {props.leadTime}
              </div>
            )}
          </div>
          <div style={foot}>ඇණවුම් කිරීමට Inbox එකට message කරන්න</div>
        </div>
      </div>

      <button
        onClick={download}
        disabled={busy}
        className="mt-3 w-full rounded-2xl bg-brown py-3 font-bold text-cream disabled:opacity-60"
      >
        {busy ? "Save වෙමින්..." : "Poster එක download කරන්න"}
      </button>
    </div>
  );
}

const pillTop: React.CSSProperties = {
  background: "#6B3E1D",
  color: "#FFF1E2",
  fontWeight: 700,
  fontSize: 30,
  padding: "14px 34px",
  borderRadius: 999,
};
const hero: React.CSSProperties = {
  width: 330,
  height: 330,
  borderRadius: "50%",
  background: "#FFFDF9",
  margin: "26px 0 24px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 18px 50px rgba(120,70,30,.18)",
};
const title: React.CSSProperties = {
  fontWeight: 700,
  fontSize: 72,
  lineHeight: 1.42,
  color: "#5A3418",
  textAlign: "center",
};
const sub: React.CSSProperties = {
  fontWeight: 400,
  fontSize: 34,
  lineHeight: 1.6,
  color: "#8A5B34",
  textAlign: "center",
  marginTop: 10,
  maxWidth: 820,
};
const pricePill: React.CSSProperties = {
  marginTop: 30,
  background: "#D4572A",
  color: "#fff",
  fontWeight: 700,
  fontSize: 52,
  padding: "16px 48px",
  borderRadius: 22,
};
const rows: React.CSSProperties = {
  marginTop: 30,
  display: "flex",
  flexDirection: "column",
  gap: 16,
  alignItems: "center",
};
const row: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 16,
  fontSize: 36,
  color: "#5A3418",
};
const dot: React.CSSProperties = { width: 16, height: 16, borderRadius: "50%", background: "#D4572A", flex: "none" };
const foot: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: 0,
  background: "#6B3E1D",
  color: "#FFF1E2",
  fontWeight: 700,
  fontSize: 34,
  padding: 26,
  textAlign: "center",
};

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setSession } from "@/lib/store";

const CATEGORIES = [
  { id: "food", label: "ආහාර / කේක්" },
  { id: "clothing", label: "ඇඳුම්" },
  { id: "crafts", label: "අත්කම්" },
  { id: "beauty", label: "රූපලාවණ්‍ය" },
  { id: "other", label: "වෙනත්" },
];

export default function Onboarding() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    if (!/^\d{6}$/.test(code)) return setError("කේතය අංක 6ක් විය යුතුයි");
    if (!businessName.trim()) return setError("ව්‍යාපාරයේ නම ඇතුළත් කරන්න");
    if (!category) return setError("වර්ගයක් තෝරන්න");

    setBusy(true);
    try {
      const res = await fetch("/api/participant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, businessName: businessName.trim(), category }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "දෝෂයක් ඇති විය");
      }
      setSession({ code, businessName: businessName.trim(), category });
      router.replace("/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : "දෝෂයක් ඇති විය");
      setBusy(false);
    }
  }

  return (
    <main className="pt-14">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="Wiyaman" className="h-20 w-auto" />
      <p className="mt-4 leading-sinhala text-brownsoft">
        ඔබේ ව්‍යාපාරය සඳහා posts සහ posters හදන AI සහායක. පටන් ගන්න ඔබට ලැබුණු අංක 6ක කේතය ඇතුළත් කරන්න.
      </p>

      <div className="mt-8 space-y-5">
        <Field label="ඔබේ කේතය (අංක 6)">
          <input
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="123456"
            className="w-full rounded-2xl border border-peach bg-white px-4 py-3 text-lg tracking-widest outline-none focus:border-terracotta"
          />
        </Field>

        <Field label="ව්‍යාපාරයේ නම">
          <input
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="උදා: Nimali's Cakes"
            className="w-full rounded-2xl border border-peach bg-white px-4 py-3 text-lg outline-none focus:border-terracotta"
          />
        </Field>

        <Field label="ඔබ විකුණන්නේ">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  category === c.id ? "bg-terracotta text-white" : "bg-white text-brown border border-peach"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={submit}
          disabled={busy}
          className="w-full rounded-2xl bg-terracotta py-4 text-lg font-bold text-white disabled:opacity-60"
        >
          {busy ? "පූරණය වෙමින්..." : "පටන් ගන්න"}
        </button>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-brown">{label}</span>
      {children}
    </label>
  );
}

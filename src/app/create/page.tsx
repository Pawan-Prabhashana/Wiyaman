"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSession, type Session } from "@/lib/store";
import CopyButton from "@/components/CopyButton";
import Poster from "@/components/Poster";

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="pt-16 text-brownsoft">පූරණය වෙමින්...</div>}>
      <Create />
    </Suspense>
  );
}

const DETAIL_CHIPS = ["ගෙදර හදන", "නැවුම්", "Preservatives නෑ", "අලුතින් හදන", "සීමිත ප්‍රමාණයක්"];
const OCCASIONS = ["", "අවුරුදු", "නත්තල", "රාමසාන්", "වෙසක්", "උපන්දිනය"];
const LEAD = ["", "අදම ලැබේ", "දවසකට කලින් ඇණවුම් කරන්න", "දින 2කට කලින් ඇණවුම් කරන්න"];

type Result = { id: string; caption: string; description: string; tagline: string };

function Create() {
  const router = useRouter();
  const params = useSearchParams();
  const mode = params.get("mode") === "fix" ? "fix" : "post";

  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/onboarding");
    else setSession(s);
  }, [router]);

  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [details, setDetails] = useState<string[]>([]);
  const [occasion, setOccasion] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [draft, setDraft] = useState("");

  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const posterTagline = useMemo(() => {
    if (!result) return "";
    return result.description.split(/[.\n]/)[0]?.slice(0, 80) ?? "";
  }, [result]);

  if (!session) return null;

  async function run(tone: "default" | "shorter" | "friendlier", parentId?: string) {
    setError("");
    if (mode === "post" && !product.trim()) return setError("නිෂ්පාදනයේ නම ඇතුළත් කරන්න");
    if (mode === "fix" && !draft.trim()) return setError("ඔබේ post එක ඇතුළත් කරන්න");

    setBusy(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: session!.code,
          category: session!.category,
          type: mode,
          product,
          price,
          deliveryArea,
          details,
          occasion,
          tone,
          draft,
          parentId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "දෝෂයක් ඇති විය");
      setResult({ id: data.id, caption: data.caption, description: data.description, tagline: data.tagline ?? "" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "දෝෂයක් ඇති විය");
    } finally {
      setBusy(false);
    }
  }

  function log(event: string) {
    if (!session || !result) return;
    fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: session.code, event, meta: { generationId: result.id } }),
    }).catch(() => {});
  }

  function toggleDetail(d: string) {
    setDetails((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }

  return (
    <main className="pt-10">
      <Link href="/home" className="text-sm text-brownsoft">
        ← ආපසු
      </Link>
      <h1 className="mt-3 text-2xl font-bold">
        {mode === "fix" ? "Post එක හදාගන්න" : "Post එකක් හදන්න"}
      </h1>

      {!result && (
        <div className="mt-6 space-y-5">
          {mode === "post" ? (
            <>
              <Field label="නිෂ්පාදනය">
                <input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="උදා: බටර් කේක්" className={inputCls} />
              </Field>
              <Field label="මිල (අවශ්‍ය නම්)">
                <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="උදා: රු. 1,800" className={inputCls} />
              </Field>
              <Field label="Delivery කරන ප්‍රදේශය (අවශ්‍ය නම්)">
                <input value={deliveryArea} onChange={(e) => setDeliveryArea(e.target.value)} placeholder="උදා: කොළඹ අවට" className={inputCls} />
              </Field>
              <Field label="විශේෂ කරුණු">
                <Chips options={DETAIL_CHIPS} selected={details} onToggle={toggleDetail} />
              </Field>
              <Field label="උත්සවයක් සඳහාද? (අවශ්‍ය නම්)">
                <SingleChips options={OCCASIONS} value={occasion} onPick={setOccasion} />
              </Field>
              <Field label="ඇණවුම් කවදාටද? (අවශ්‍ය නම්)">
                <SingleChips options={LEAD} value={leadTime} onPick={setLeadTime} />
              </Field>
            </>
          ) : (
            <Field label="ඔබ ලියපු post එක">
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={5}
                placeholder="ඔබ සාමාන්‍යයෙන් ලියන post එක මෙතන type කරන්න..."
                className={inputCls}
              />
            </Field>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button onClick={() => run("default")} disabled={busy} className="w-full rounded-2xl bg-terracotta py-4 text-lg font-bold text-white disabled:opacity-60">
            {busy ? "හදමින්..." : "හදන්න"}
          </button>
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-5">
          <Card>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-brownsoft">Caption</span>
              <CopyButton text={result.caption} label="Copy" onCopied={() => log("copy_caption")} />
            </div>
            <p className="whitespace-pre-wrap leading-sinhala">{result.caption}</p>
          </Card>

          <Card>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-brownsoft">Description</span>
              <CopyButton text={result.description} label="Copy" onCopied={() => log("copy_description")} />
            </div>
            <p className="whitespace-pre-wrap leading-sinhala">{result.description}</p>
          </Card>

          {mode === "post" && product.trim() && (
            <Card>
              <span className="mb-3 block text-sm font-bold text-brownsoft">Poster</span>
              <Poster
                businessName={session.businessName}
                product={product}
                tagline={result.tagline || posterTagline}
                price={price || undefined}
                deliveryArea={deliveryArea || undefined}
                leadTime={leadTime || undefined}
                onDownloaded={() => log("download_poster")}
              />
            </Card>
          )}

          <div className="flex flex-wrap gap-2">
            <button onClick={() => run("shorter", result.id)} disabled={busy} className={regenCls}>කෙටියෙන්</button>
            <button onClick={() => run("friendlier", result.id)} disabled={busy} className={regenCls}>මිත්‍රශීලීව</button>
            <button onClick={() => setResult(null)} disabled={busy} className={regenCls}>නැවත හදන්න</button>
          </div>
        </div>
      )}
    </main>
  );
}

const inputCls =
  "w-full rounded-2xl border border-peach bg-white px-4 py-3 text-base outline-none focus:border-terracotta";
const regenCls = "rounded-full border border-peach bg-white px-4 py-2 text-sm font-bold text-brown disabled:opacity-60";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-brown">{label}</span>
      {children}
    </label>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-peach bg-white p-5 shadow-sm">{children}</div>;
}

function Chips({ options, selected, onToggle }: { options: string[]; selected: string[]; onToggle: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onToggle(o)}
          className={`rounded-full px-3 py-2 text-sm ${
            selected.includes(o) ? "bg-terracotta text-white" : "border border-peach bg-white text-brown"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function SingleChips({ options, value, onPick }: { options: string[]; value: string; onPick: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o || "none"}
          type="button"
          onClick={() => onPick(o)}
          className={`rounded-full px-3 py-2 text-sm ${
            value === o ? "bg-terracotta text-white" : "border border-peach bg-white text-brown"
          }`}
        >
          {o === "" ? "නැත" : o}
        </button>
      ))}
    </div>
  );
}

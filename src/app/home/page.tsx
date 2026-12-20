"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getSession, clearSession, type Session } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const [session, setSessionState] = useState<Session | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/onboarding");
    else setSessionState(s);
  }, [router]);

  if (!session) return null;

  return (
    <main className="pt-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="Wiyaman" className="h-10 w-auto" />
      <p className="mt-8 text-sm text-brownsoft">ආයුබෝවන්,</p>
      <h1 className="text-2xl font-bold">{session.businessName}</h1>

      <div className="mt-10 space-y-4">
        <Link
          href="/create?mode=post"
          className="block rounded-3xl bg-terracotta p-6 text-white shadow-lg shadow-terracotta/20"
        >
          <span className="text-xl font-bold">Post එකක් හදන්න</span>
          <span className="mt-1 block text-sm text-white/90">
            නිෂ්පාදනය ගැන කරුණු ටික දෙන්න, caption එකයි poster එකයි හදලා දෙන්නම්.
          </span>
        </Link>

        <Link
          href="/create?mode=fix"
          className="block rounded-3xl border border-peach bg-white p-6 shadow-sm"
        >
          <span className="text-xl font-bold text-brown">Post එකක් හදාගන්න</span>
          <span className="mt-1 block text-sm text-brownsoft">
            ඔබ ලියපු caption එකක් දෙන්න, වඩා හොඳට හදලා දෙන්නම්.
          </span>
        </Link>
      </div>

      <button
        onClick={() => {
          clearSession();
          router.replace("/onboarding");
        }}
        className="mt-12 text-sm text-brownsoft underline"
      >
        වෙනත් කේතයකින් ඇතුළු වන්න
      </button>
    </main>
  );
}

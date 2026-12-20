"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/store";

// Entry point: send the seller to onboarding or straight to home.
export default function Index() {
  const router = useRouter();
  useEffect(() => {
    const s = getSession();
    router.replace(s ? "/home" : "/onboarding");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-brownsoft">පූරණය වෙමින්...</p>
    </div>
  );
}

"use client";

import { useState } from "react";

export default function CopyButton({
  text,
  label,
  onCopied,
}: {
  text: string;
  label: string;
  onCopied?: () => void;
}) {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older mobile browsers without the clipboard API.
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setDone(true);
    onCopied?.();
    setTimeout(() => setDone(false), 1800);
  }

  return (
    <button
      onClick={copy}
      className="rounded-xl border border-terracotta px-4 py-2 text-sm font-bold text-terracotta"
    >
      {done ? "✓ Copy කළා" : label}
    </button>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);
    // Optimistic icon swap before clipboard resolves
    setStatus("copied");

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setStatus("failed");
    }

    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 1600);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="tactile-btn inline-flex h-7 items-center gap-1.5 rounded-full pl-2.5 pr-3 text-[12px] font-medium tracking-[-0.01em] text-[var(--ink-12)]"
      aria-label={status === "copied" ? "Copied to clipboard" : label}
    >
      <span className="relative flex h-3.5 w-3.5 items-center justify-center">
        <Copy
          className={`h-3.5 w-3.5 text-[var(--ink-10)] transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
            status === "copied"
              ? "scale-75 opacity-0"
              : "scale-100 opacity-100"
          }`}
        />
        <Check
          className={`absolute h-3.5 w-3.5 text-[var(--ink-12)] transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
            status === "copied"
              ? "scale-100 opacity-100"
              : "scale-75 opacity-0"
          }`}
        />
      </span>
      <span>
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Copy failed"
            : label}
      </span>
    </button>
  );
}

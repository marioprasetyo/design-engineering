"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy code" }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus("copied");

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setStatus("failed");
    }

    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 1800);
  }

  const visibleLabel =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Unable to copy"
        : label;

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className="craft-btn hit-expand inline-flex h-7 items-center gap-1.5 rounded-full ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
      >
        <span
          className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <Copy
            strokeWidth={1.75}
            className={`icon-swap h-3.5 w-3.5 text-[var(--color-text-muted)] ${
              status === "copied" ? "icon-swap-hidden" : "icon-swap-visible"
            }`}
          />
          <Check
            strokeWidth={1.75}
            className={`icon-swap absolute h-3.5 w-3.5 text-[var(--color-text-primary)] ${
              status === "copied" ? "icon-swap-visible" : "icon-swap-hidden"
            }`}
          />
        </span>
        <span>{visibleLabel}</span>
      </button>

      {/* Permanent polite live region for screen-reader confirmation */}
      <span role="status" className="sr-only">
        {status === "copied"
          ? "Code copied to clipboard."
          : status === "failed"
            ? "Unable to copy code. Select the snippet manually and press copy."
            : ""}
      </span>
    </>
  );
}

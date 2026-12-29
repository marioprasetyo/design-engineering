import { ArrowUpRight } from "lucide-react";
import { experiments } from "@/experiments/registry";
import { GalleryClient } from "@/components/gallery-client";

export default function HomePage() {
  const count = String(experiments.length).padStart(2, "0");

  return (
    <main className="mx-auto max-w-[1040px] px-5 pb-24 pt-12 sm:px-8 sm:pt-16">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-10)]">
            <span className="font-mono tabular-nums">{count} shipped</span>
            <span>·</span>
            <span>Daily craft lab</span>
          </div>
          <h1 className="mt-2 text-[24px] font-medium leading-8 tracking-[-0.02em] text-[var(--ink-12)]">
            <span className="text-[var(--ink-11)]">Mario Prasetyo</span>{" "}
            <span>Design Engineering</span>
          </h1>
          <p className="mt-1.5 max-w-[520px] text-[13px] leading-5 text-[var(--ink-11)]">
            One small interaction, CSS primitive, or design-system-in-code
            detail every day. Open any study in the 16:9 studio to inspect or
            copy the pattern.
          </p>
        </div>

        <a
          href="https://x.com/MarioPrstyo"
          target="_blank"
          rel="noreferrer"
          className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium tracking-[-0.01em]"
        >
          <span>@MarioPrstyo</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-10)]" />
        </a>
      </header>

      <GalleryClient />
    </main>
  );
}

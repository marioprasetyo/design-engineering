import { ArrowUpRight } from "lucide-react";
import { experiments } from "@/experiments/registry";
import { GalleryClient } from "@/components/gallery-client";

export default function HomePage() {
  const count = String(experiments.length).padStart(2, "0");

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <main
        id="main-content"
        className="mx-auto max-w-[1040px] px-4 pb-24 pt-12 sm:px-8 sm:pt-16"
      >
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[0.75rem] leading-none text-[var(--color-text-muted)]">
              <span className="font-mono tabular-nums">{count} shipped</span>
              <span aria-hidden="true">·</span>
              <span>Daily craft lab</span>
            </div>
            <h1 className="mt-2.5 text-[1.5rem] font-medium leading-[1.2] tracking-[-0.02em] text-balance text-[var(--color-text-primary)]">
              <span className="text-[var(--color-text-secondary)]">
                Mario Prasetyo
              </span>{" "}
              <span>Design Engineering</span>
            </h1>
            <p className="mt-2 max-w-[60ch] text-[0.875rem] leading-[1.55] text-pretty text-[var(--color-text-secondary)]">
              One small interaction, CSS primitive, or design-system-in-code
              study every day. Open any study in the 16:9 studio to inspect,
              slow down to 0.25×, or copy the code.
            </p>
          </div>

          <a
            href="https://x.com/MarioPrstyo"
            target="_blank"
            rel="noreferrer"
            className="craft-btn hit-expand inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
          >
            <span>Follow @MarioPrstyo</span>
            <ArrowUpRight
              strokeWidth={1.75}
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
            />
          </a>
        </header>

        <GalleryClient />
      </main>
    </>
  );
}

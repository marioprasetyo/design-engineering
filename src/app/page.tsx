import { ArrowUpRight } from "lucide-react";
import { SITE } from "@/lib/site";
import { GalleryClient } from "@/components/gallery-client";

export default function HomePage() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <main
        id="main-content"
        className="mx-auto max-w-[1040px] px-4 pb-24 pt-10 sm:px-8 sm:pt-14"
      >
        <header className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[1.125rem] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--color-text-primary)]">
              {SITE.author}
            </h1>
            <p className="mt-1 text-[0.875rem] leading-[1.45] text-[var(--color-text-muted)]">
              Design engineering studies and agent skills.
            </p>
          </div>

          <nav aria-label="Profile links" className="flex items-center gap-2">
            <a
              href={`https://github.com/${SITE.githubRepo}`}
              target="_blank"
              rel="noreferrer"
              className="craft-btn hit-expand inline-flex h-8 items-center gap-1 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
            >
              <span>GitHub</span>
              <ArrowUpRight
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
              />
            </a>
            <a
              href={SITE.xUrl}
              target="_blank"
              rel="noreferrer"
              className="craft-btn hit-expand inline-flex h-8 items-center gap-1 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
            >
              <span>{SITE.xHandle}</span>
              <ArrowUpRight
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
              />
            </a>
          </nav>
        </header>

        <GalleryClient />
      </main>
    </>
  );
}

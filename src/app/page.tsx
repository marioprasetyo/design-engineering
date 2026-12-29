import { SITE } from "@/lib/site";
import { GalleryClient } from "@/components/gallery-client";
import { ThemeToggle } from "@/components/theme-toggle";
import { GitHubIcon, XIcon } from "@/components/brand-icons";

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

          <nav aria-label="Profile links" className="flex items-center gap-1">
            <a
              href={`https://github.com/${SITE.githubRepo}`}
              target="_blank"
              rel="noreferrer"
              className="craft-ghost hit-expand inline-flex h-7 items-center gap-1.5 rounded-[7px] ps-2 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
            >
              <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
              <span>GitHub</span>
            </a>
            <a
              href={SITE.xUrl}
              target="_blank"
              rel="noreferrer"
              className="craft-ghost hit-expand inline-flex h-7 items-center gap-1.5 rounded-[7px] ps-2 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
            >
              <XIcon className="h-3 w-3 shrink-0" />
              <span>{SITE.xHandle}</span>
            </a>
            <span
              aria-hidden="true"
              className="mx-1 h-3.5 w-px bg-[var(--color-border-subtle)]"
            />
            <ThemeToggle />
          </nav>
        </header>

        <GalleryClient />
      </main>
    </>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiments } from "@/experiments/registry";
import {
  CATEGORY_LABELS,
  type ExperimentCategory,
} from "@/experiments/types";

export function GalleryClient() {
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | ExperimentCategory
  >("all");

  const availableCategories = Array.from(
    new Set(experiments.map((e) => e.meta.category))
  );

  const visibleExperiments =
    selectedCategory === "all"
      ? experiments
      : experiments.filter((e) => e.meta.category === selectedCategory);

  return (
    <section id="experiments-grid" aria-label="Daily design engineering studies">
      {availableCategories.length > 1 && (
        <div
          className="mb-6 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter studies by category"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`hit-expand h-8 rounded-full px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color] duration-150 [transition-timing-function:var(--ease-out)] ${
              selectedCategory === "all"
                ? "craft-btn-primary"
                : "craft-btn text-[var(--color-text-secondary)]"
            }`}
          >
            All ({experiments.length})
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`hit-expand h-8 rounded-full px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color] duration-150 [transition-timing-function:var(--ease-out)] ${
                selectedCategory === cat
                  ? "craft-btn-primary"
                  : "craft-btn text-[var(--color-text-secondary)]"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {visibleExperiments.length === 0 ? (
        <div className="craft-card flex flex-col items-center justify-center rounded-[16px] px-6 py-12 text-center">
          <p className="text-[0.875rem] font-medium text-[var(--color-text-primary)]">
            No studies in{" "}
            {selectedCategory === "all"
              ? "this gallery"
              : CATEGORY_LABELS[selectedCategory]}
          </p>
          <p className="mt-1 text-[0.8125rem] text-[var(--color-text-muted)]">
            Reset the category filter to view every shipped study.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className="craft-btn mt-4 inline-flex h-8 items-center rounded-full px-3.5 text-[0.75rem] font-medium"
          >
            Clear filter
          </button>
        </div>
      ) : (
        /* 2-column craft gallery — concentric outer 16px = 8px padding + 8px inner radius */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleExperiments.map(({ meta, Component }) => {
            const isDark = meta.defaultBackdrop === "dark";
            return (
              <article
                key={meta.slug}
                className="craft-card group flex min-w-0 flex-col overflow-hidden rounded-[16px] p-2"
              >
                {/* Live visual 16:9 specimen preview (inert so Tab flow stays clean and full-size targets live in Studio) */}
                <div
                  aria-hidden="true"
                  inert={true}
                  className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[8px] ${
                    isDark
                      ? "bg-[var(--color-bg-stage-dark)]"
                      : "bg-[var(--color-bg-stage-light)]"
                  }`}
                >
                  <div className="pointer-events-none origin-center scale-[0.58] sm:scale-[0.68]">
                    <Component />
                  </div>
                </div>

                {/* Card metadata & action */}
                <div className="flex items-start justify-between gap-4 px-2.5 pb-2 pt-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-muted)]">
                        {meta.day}
                      </span>
                      <span className="inline-flex h-5 items-center rounded-full bg-[var(--color-bg-control)] px-2 text-[0.6875rem] font-medium leading-none whitespace-nowrap text-[var(--color-text-secondary)]">
                        {CATEGORY_LABELS[meta.category]}
                      </span>
                    </div>
                    <h2 className="mt-2 text-[0.9375rem] font-medium leading-[1.3] text-balance text-[var(--color-text-primary)]">
                      {meta.title}
                    </h2>
                    <p className="mt-1 text-[0.8125rem] leading-[1.5] text-pretty text-[var(--color-text-secondary)]">
                      {meta.summary}
                    </p>
                  </div>

                  <Link
                    href={`/lab/${meta.slug}`}
                    className="craft-btn hit-expand mt-0.5 inline-flex h-8 shrink-0 items-center gap-1 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
                  >
                    <span>Open studio</span>
                    <ArrowUpRight
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                    />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

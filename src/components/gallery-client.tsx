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
    <section id="experiments-grid" aria-label="Design engineering studies">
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
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className="craft-btn mt-4 inline-flex h-8 items-center rounded-full px-3.5 text-[0.75rem] font-medium"
          >
            Clear filter
          </button>
        </div>
      ) : (
        /* 2-column gallery — concentric double-bezel (interfaces.dev / Antigravity hairline borders, no shadow) */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleExperiments.map(({ meta, Component, Thumbnail }) => {
            const isDark = meta.defaultBackdrop === "dark";
            return (
              <Link
                key={meta.slug}
                href={`/lab/${meta.slug}`}
                className="craft-bezel group flex min-w-0 flex-col active:scale-[0.99]"
              >
                <div className="craft-bezel-inner flex min-w-0 flex-col overflow-hidden">
                  {/* Dedicated 16:9 cover thumbnail */}
                  <div
                    aria-hidden="true"
                    inert={true}
                    className={`relative flex aspect-video w-full items-center justify-center overflow-hidden border-b border-[var(--color-border-subtle)] ${
                      Thumbnail
                        ? "bg-[var(--color-thumb-bg)]"
                        : isDark
                          ? "bg-[var(--color-bg-stage-dark)]"
                          : "bg-[var(--color-bg-stage-light)]"
                    }`}
                  >
                    {Thumbnail ? (
                      <Thumbnail />
                    ) : (
                      <div className="pointer-events-none origin-center scale-[0.58] sm:scale-[0.68]">
                        <Component />
                      </div>
                    )}
                  </div>

                  {/* Single quiet metadata row */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <div className="flex min-w-0 items-baseline gap-2.5">
                      <span className="shrink-0 font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-muted)]">
                        {meta.day}
                      </span>
                      <h2 className="min-w-0 text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
                        {meta.title}
                      </h2>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                        /{meta.slug}
                      </span>
                      <ArrowUpRight
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 [transition-timing-function:var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-text-primary)]"
                      />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

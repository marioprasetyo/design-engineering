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
    <div>
      {/* Filter pills — only shown when more than 1 category exists */}
      {availableCategories.length > 1 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`h-7 rounded-full px-3 text-[12px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
              selectedCategory === "all"
                ? "bg-[var(--ink-12)] text-[var(--ink-1)]"
                : "tactile-btn text-[var(--ink-11)]"
            }`}
          >
            All ({experiments.length})
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-7 rounded-full px-3 text-[12px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                selectedCategory === cat
                  ? "bg-[var(--ink-12)] text-[var(--ink-1)]"
                  : "tactile-btn text-[var(--ink-11)]"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      )}

      {/* 2-column craft gallery (inspired by itsbatu.com/skills & andreas.vision) */}
      <div className="grid gap-5 md:grid-cols-2">
        {visibleExperiments.map(({ meta, Component }) => {
          const isDark = meta.defaultBackdrop === "dark";
          return (
            <article
              key={meta.slug}
              className="tactile-card group flex flex-col overflow-hidden rounded-[12px] p-2"
            >
              {/* Live 16:9 interactive thumbnail preview */}
              <div
                className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[8px] ${
                  isDark ? "bg-[#0B0B0C]" : "bg-[#F4F4F2]"
                }`}
              >
                <div className="pointer-events-auto origin-center scale-[0.68] sm:scale-[0.74]">
                  <Component />
                </div>
              </div>

              {/* Card footer */}
              <div className="flex items-start justify-between gap-3 px-2.5 pb-2 pt-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-[var(--ink-10)]">
                      {meta.day}
                    </span>
                    <span className="inline-flex h-5 items-center rounded-full bg-[var(--ink-3)] px-2 text-[11px] font-medium text-[var(--ink-11)]">
                      {CATEGORY_LABELS[meta.category]}
                    </span>
                  </div>
                  <h2 className="mt-1.5 truncate text-[15px] font-medium leading-5 text-[var(--ink-12)]">
                    {meta.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[var(--ink-11)]">
                    {meta.summary}
                  </p>
                </div>

                <Link
                  href={`/lab/${meta.slug}`}
                  className="tactile-btn mt-0.5 inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-medium tracking-[-0.01em]"
                >
                  <span>Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-10)]" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

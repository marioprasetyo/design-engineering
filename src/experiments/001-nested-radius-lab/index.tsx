"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";

type RadiusMode = "naive" | "optical";

const MODES: { id: RadiusMode; label: string }[] = [
  { id: "naive", label: "Same" },
  { id: "optical", label: "Optical" },
];

export default function NestedRadiusLabExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [mode, setMode] = useState<RadiusMode>("optical");
  const [showGuides, setShowGuides] = useState(true);
  const [outerRadius, setOuterRadius] = useState(32);
  const [padding, setPadding] = useState(14);

  const innerRadius =
    mode === "optical" ? Math.max(0, outerRadius - padding) : outerRadius;

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % MODES.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + MODES.length) % MODES.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = MODES.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      setMode(MODES[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div className="flex w-full max-w-[400px] flex-col items-center gap-6">
      {/* Single hero specimen floating directly on the 16:9 stage */}
      <div
        className="relative w-full border border-transparent bg-[var(--color-bg-surface)] shadow-[var(--shadow-stage-card)]"
        style={{
          borderRadius: `${outerRadius}px`,
          padding: `${padding}px`,
        }}
      >
        {/* Minimal corner geometry overlay (SVG aligned 1:1 with the real top-left corner) */}
        {showGuides && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
          >
            {/* Outer corner tangent box */}
            <rect
              x="0"
              y="0"
              width={outerRadius}
              height={outerRadius}
              fill="none"
              stroke="var(--color-guide-line)"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            {/* Top padding caliper */}
            <line
              x1="50%"
              y1="1"
              x2="50%"
              y2={Math.max(1, padding - 1)}
              stroke="var(--color-guide-line)"
              strokeWidth="1.25"
            />
            {/* Shared / split center-of-curvature dots */}
            <circle
              cx={outerRadius}
              cy={outerRadius}
              r="3"
              fill={
                mode === "optical"
                  ? "var(--color-thumb-accent)"
                  : "var(--color-status-danger-dot)"
              }
            />
            {mode === "naive" && (
              <circle
                cx={padding + innerRadius}
                cy={padding + innerRadius}
                r="3"
                fill="var(--color-status-danger-dot)"
                fillOpacity="0.45"
              />
            )}
          </svg>
        )}

        {/* Inner concentric card */}
        <div
          className="flex h-[184px] flex-col justify-between bg-[var(--color-bg-specimen-dark)] p-5 text-[var(--color-text-on-dark)]"
          style={{
            borderRadius: `${innerRadius}px`,
            transitionProperty: "border-radius",
            transitionDuration: `${200 * timeScale}ms`,
            transitionTimingFunction: "var(--ease-out)",
          }}
        >
          <div className="flex items-center justify-end">
            <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-on-dark-muted)]">
              {mode === "optical"
                ? `${outerRadius} − ${padding} = ${innerRadius}px`
                : `${innerRadius}px`}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[0.875rem] font-medium leading-none tracking-[-0.01em]">
              {mode === "optical" ? "Concentric" : "Pinched"}
            </span>
            <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-on-dark-muted)]">
              R {innerRadius}
            </span>
          </div>
        </div>
      </div>

      {/* Minimalist control dock */}
      <div className="w-full space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div
            className="relative inline-flex h-[32px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
            role="tablist"
            aria-label="Border radius mode"
          >
            {MODES.map((tab, index) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setMode(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={`relative z-10 h-[26px] rounded-[6px] px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-colors duration-150 [transition-timing-function:var(--ease-out)] ${
                    active
                      ? "text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`radius-mode-pill-${uid}`}
                      transition={{
                        type: "spring",
                        duration: 0.4 * timeScale,
                        bounce: 0,
                      }}
                      className="absolute inset-0 -z-10 rounded-[6px] border border-transparent bg-[var(--color-bg-surface)] shadow-[var(--shadow-control)]"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={showGuides}
            onClick={() => setShowGuides((v) => !v)}
            className={`craft-ghost hit-expand inline-flex h-7 items-center rounded-[7px] px-2 text-[0.75rem] font-medium leading-none whitespace-nowrap ${
              showGuides ? "text-[var(--color-guide-line)]" : ""
            }`}
          >
            Guides
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
              <span className="text-[var(--color-text-muted)]">Radius</span>
              <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                {outerRadius}
              </span>
            </div>
            <input
              type="range"
              min={16}
              max={48}
              step={1}
              value={outerRadius}
              onChange={(e) => setOuterRadius(Number(e.target.value))}
              className="craft-slider w-full"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
              <span className="text-[var(--color-text-muted)]">Padding</span>
              <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                {padding}
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              step={1}
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
              className="craft-slider w-full"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

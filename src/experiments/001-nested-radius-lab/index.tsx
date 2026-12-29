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
    /* Unified double-bezel card (interfaces.dev / Antigravity hairline system) */
    <div className="craft-bezel w-full max-w-[440px]">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top zone: Live concentric specimen */}
        <div className="flex items-center justify-center bg-[var(--color-bg-subtle)] p-6">
          <div
            className="relative w-full border border-[var(--color-border-control)] bg-[var(--color-bg-surface)]"
            style={{
              borderRadius: `${outerRadius}px`,
              padding: `${padding}px`,
            }}
          >
            {/* Precision corner arc overlay — stays flush along the real arcs, zero protruding box */}
            {showGuides && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
              >
                {/* Outer top-left quarter arc */}
                <path
                  d={`M 0 ${outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${outerRadius} 0`}
                  fill="none"
                  stroke="var(--color-guide-line)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                {/* Inner top-left quarter arc */}
                {innerRadius > 0 && (
                  <path
                    d={`M ${padding} ${padding + innerRadius} A ${innerRadius} ${innerRadius} 0 0 1 ${padding + innerRadius} ${padding}`}
                    fill="none"
                    stroke={
                      mode === "optical"
                        ? "var(--color-thumb-accent)"
                        : "var(--color-status-danger-dot)"
                    }
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                )}
                {/* Top padding gap caliper */}
                <line
                  x1="50%"
                  y1="1"
                  x2="50%"
                  y2={Math.max(1, padding - 1)}
                  stroke="var(--color-guide-line)"
                  strokeWidth="1.25"
                />
                {/* Center-of-curvature markers */}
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

            {/* Inner card */}
            <div
              className="flex h-[156px] flex-col justify-between bg-[var(--color-bg-specimen-dark)] p-4 text-[var(--color-text-on-dark)]"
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
                <span className="text-[0.8125rem] font-medium leading-none tracking-[-0.01em]">
                  {mode === "optical" ? "Concentric" : "Pinched"}
                </span>
                <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-on-dark-muted)]">
                  R {innerRadius}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom zone: Anchored controls */}
        <div className="space-y-3.5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3.5">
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
                        className="absolute inset-0 -z-10 rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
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
    </div>
  );
}

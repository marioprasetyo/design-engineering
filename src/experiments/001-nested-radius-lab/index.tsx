"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Check, Ruler } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type RadiusMode = "naive" | "optical";

const MODES: { id: RadiusMode; label: string }[] = [
  { id: "naive", label: "Same radius" },
  { id: "optical", label: "Optical concentric" },
];

export default function NestedRadiusLabExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const gridPatternId = `corner-grid-${uid}`;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [mode, setMode] = useState<RadiusMode>("optical");
  const [showGuides, setShowGuides] = useState(false);
  const [outerRadius, setOuterRadius] = useState(28);
  const [padding, setPadding] = useState(12);

  const innerRadius =
    mode === "optical" ? Math.max(0, outerRadius - padding) : outerRadius;

  // Geometry for the 2.4× magnified corner loupe (SVG viewBox: 0..132 × 0..118)
  const scale = 2.4;
  const padPx = padding * scale;
  const rOut = outerRadius * scale;
  const rIn = innerRadius * scale;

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
    /* Concentric card: 24px outer = 16px padding + 8px inner well radius */
    <div className="w-full max-w-[548px] rounded-[24px] border border-transparent bg-[var(--color-bg-surface)] p-4 shadow-[var(--shadow-stage-card)]">
      {/* Top row: APG segmented mode control + redline guides toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="relative inline-flex h-[34px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
          role="tablist"
          aria-label="Border radius calculation mode"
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
                id={`${uid}-tab-${tab.id}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setMode(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`relative z-10 h-7 rounded-[6px] px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-colors duration-150 [transition-timing-function:var(--ease-out)] ${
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

        <div className="flex items-center gap-2.5">
          <div className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-muted)]">
            <span className="text-[var(--color-text-primary)]">R</span>
            <sub>in</sub> ={" "}
            {mode === "optical" ? (
              <>
                {outerRadius} − {padding} ={" "}
                <span className="font-medium text-[var(--color-text-primary)]">
                  {innerRadius}px
                </span>
              </>
            ) : (
              <span className="font-medium text-[var(--color-status-danger-fg)]">
                {innerRadius}px
              </span>
            )}
          </div>

          <button
            type="button"
            aria-pressed={showGuides}
            onClick={() => setShowGuides((v) => !v)}
            className={`craft-btn hit-expand inline-flex h-7 items-center gap-1 rounded-full ps-2 pe-2.5 text-[0.75rem] font-medium leading-none whitespace-nowrap ${
              showGuides
                ? "text-[var(--color-guide-line)]"
                : "text-[var(--color-text-muted)]"
            }`}
          >
            <Ruler
              strokeWidth={1.75}
              aria-hidden="true"
              className="h-3 w-3 shrink-0"
            />
            <span>Guides</span>
          </button>
        </div>
      </div>

      {/* Main visual: Live nested card + 2.4× magnified corner loupe */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* Live nested card specimen */}
        <div className="relative flex items-center justify-center rounded-[8px] bg-[var(--color-bg-subtle)] p-4">
          <div
            className="relative w-full border border-transparent bg-[var(--color-bg-surface)] shadow-[var(--shadow-card)]"
            style={{
              borderRadius: `${outerRadius}px`,
              padding: `${padding}px`,
              outline: showGuides
                ? "1px solid var(--color-guide-line)"
                : "1px solid transparent",
              outlineOffset: "-1px",
            }}
          >
            {/* Optional Figma-style pink padding redline pill (inspired by interfaces.dev Issue 21) */}
            {showGuides && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-[var(--color-guide-line)] px-1.5 py-0.5 font-mono text-[0.625rem] font-medium leading-none tabular-nums text-white"
              >
                pad {padding}
              </span>
            )}

            <div
              className="flex min-h-[116px] flex-col justify-between bg-[var(--color-bg-specimen-dark)] p-3.5 text-[var(--color-text-on-dark)]"
              style={{
                borderRadius: `${innerRadius}px`,
                transitionProperty: "border-radius",
                transitionDuration: `${200 * timeScale}ms`,
                transitionTimingFunction: "var(--ease-out)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[0.6875rem] leading-none tabular-nums text-[var(--color-text-on-dark-muted)]">
                  inner {innerRadius}px
                </span>

                {/* Paired color + icon + text cue (WCAG 1.4.1) */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium leading-none whitespace-nowrap ${
                    mode === "optical"
                      ? "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]"
                      : "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]"
                  }`}
                >
                  {mode === "optical" ? (
                    <Check
                      strokeWidth={2}
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0"
                    />
                  ) : (
                    <AlertTriangle
                      strokeWidth={2}
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0"
                    />
                  )}
                  <span>{mode === "optical" ? "Concentric" : "Pinched"}</span>
                </span>
              </div>

              <div className="mt-4">
                <p className="text-[0.8125rem] font-medium leading-[1.3]">
                  Nested surface
                </p>
                <p className="mt-0.5 text-[0.75rem] leading-[1.4] text-[var(--color-text-on-dark-muted)]">
                  {mode === "optical"
                    ? "Parallel corner gap"
                    : "Pinched diagonal corner"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2.4× Corner Loupe */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[8px] bg-[var(--color-bg-subtle)] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[0.75rem] font-medium leading-none text-[var(--color-text-muted)]">
              Corner zoom
            </span>
            <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-muted)]">
              2.4×
            </span>
          </div>

          <div className="relative mt-2 h-[118px] w-full overflow-hidden rounded-[6px] border border-transparent bg-[var(--color-bg-surface)] shadow-[var(--shadow-control)]">
            <svg
              viewBox="0 0 132 118"
              className="h-full w-full"
              role="img"
              aria-label={
                mode === "optical"
                  ? `Magnified corner showing concentric arcs with outer radius ${outerRadius}px and inner radius ${innerRadius}px sharing one center.`
                  : `Magnified corner showing misaligned arcs where both outer and inner radii equal ${outerRadius}px.`
              }
            >
              <defs>
                <pattern
                  id={gridPatternId}
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 12 0 L 0 0 0 12"
                    fill="none"
                    stroke="oklch(0.205 0.005 85 / 0.06)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="132" height="118" fill={`url(#${gridPatternId})`} />

              {/* Outer card surface */}
              <rect
                x="14"
                y="14"
                width="160"
                height="150"
                rx={rOut}
                ry={rOut}
                fill="var(--color-bg-surface)"
                stroke={
                  showGuides
                    ? "var(--color-guide-line)"
                    : "oklch(0.205 0.005 85 / 0.24)"
                }
                strokeWidth="1.25"
              />

              {/* Inner card surface */}
              <rect
                x={14 + padPx}
                y={14 + padPx}
                width="160"
                height="150"
                rx={rIn}
                ry={rIn}
                fill="var(--color-bg-specimen-dark)"
                fillOpacity="0.94"
                style={{
                  transitionProperty: "rx, ry",
                  transitionDuration: `${200 * timeScale}ms`,
                  transitionTimingFunction: "var(--ease-out)",
                }}
              />

              {/* Optional diagonal radius line when Guides is on */}
              {showGuides && (
                <line
                  x1="14"
                  y1="14"
                  x2={14 + rOut}
                  y2={14 + rOut}
                  stroke="var(--color-guide-line)"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
              )}

              {/* Center-of-curvature markers */}
              <circle
                cx={14 + rOut}
                cy={14 + rOut}
                r="2.75"
                fill={
                  mode === "optical"
                    ? "var(--color-status-positive-dot)"
                    : "var(--color-status-danger-dot)"
                }
              />
              {mode === "naive" && (
                <circle
                  cx={14 + padPx + rIn}
                  cy={14 + padPx + rIn}
                  r="2.75"
                  fill="var(--color-status-danger-dot)"
                  fillOpacity="0.45"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Sliders: direct 1:1 tracking (no transition on drag) */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
            <span className="text-[var(--color-text-secondary)]">
              Outer radius
            </span>
            <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
              {outerRadius}px
            </span>
          </div>
          <input
            type="range"
            min={12}
            max={40}
            step={1}
            value={outerRadius}
            onChange={(e) => setOuterRadius(Number(e.target.value))}
            className="craft-slider w-full"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
            <span className="text-[var(--color-text-secondary)]">Padding</span>
            <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
              {padding}px
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={20}
            step={1}
            value={padding}
            onChange={(e) => setPadding(Number(e.target.value))}
            className="craft-slider w-full"
          />
        </label>
      </div>
    </div>
  );
}

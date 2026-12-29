"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";

type RadiusMode = "naive" | "optical";

export default function NestedRadiusLabExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const gridPatternId = `corner-grid-${uid}`;
  const [mode, setMode] = useState<RadiusMode>("optical");
  const [outerRadius, setOuterRadius] = useState(28);
  const [padding, setPadding] = useState(12);

  const innerRadius =
    mode === "optical" ? Math.max(0, outerRadius - padding) : outerRadius;

  // Geometry for the 2.4x magnified corner loupe (SVG coordinate system: 0..120)
  const scale = 2.4;
  const padPx = padding * scale;
  const rOut = outerRadius * scale;
  const rIn = innerRadius * scale;

  return (
    <div className="w-full max-w-[540px] rounded-[16px] bg-white p-5 shadow-[var(--shadow-stage-card)]">
      {/* Top bar: Segmented mode switch + live formula */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="relative inline-flex h-[34px] items-center rounded-[9px] bg-[var(--ink-3)] p-[3px]"
          role="tablist"
          aria-label="Border radius mode"
        >
          {(
            [
              { id: "naive", label: "Same radius" },
              { id: "optical", label: "Optical concentric" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`relative z-10 h-7 rounded-[6px] px-3 text-[12px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                  active
                    ? "text-[var(--ink-12)]"
                    : "text-[var(--ink-10)] hover:text-[var(--ink-12)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`radius-mode-pill-${uid}`}
                    transition={{
                      type: "spring",
                      duration: 0.4 * timeScale,
                      bounce: 0.12,
                    }}
                    className="absolute inset-0 -z-10 rounded-[6px] bg-white shadow-[var(--shadow-button)]"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="font-mono text-[12px] tabular-nums text-[var(--ink-10)]">
          <span className="text-[var(--ink-12)]">R</span>
          <sub>in</sub> ={" "}
          {mode === "optical" ? (
            <>
              {outerRadius} − {padding} ={" "}
              <span className="font-medium text-[var(--ink-12)]">
                {innerRadius}px
              </span>
            </>
          ) : (
            <span className="font-medium text-[#B42318]">{innerRadius}px</span>
          )}
        </div>
      </div>

      {/* Main visual: Live nested card + 2.4x magnified corner loupe */}
      <div className="mt-4 grid grid-cols-[1.3fr_1fr] gap-3">
        {/* Live nested card specimen */}
        <div className="flex items-center justify-center rounded-[12px] bg-[var(--ink-2)] p-4">
          <div
            className="w-full bg-white shadow-[0_0_0_1px_rgb(28_27_25_/_0.09),0_2px_6px_-2px_rgb(28_27_25_/_0.08)]"
            style={{
              borderRadius: `${outerRadius}px`,
              padding: `${padding}px`,
            }}
          >
            <div
              className="flex h-[116px] flex-col justify-between bg-[#1C1B19] p-3.5 text-[#FAF9F7]"
              style={{
                borderRadius: `${innerRadius}px`,
                transition: `border-radius ${200 * timeScale}ms cubic-bezier(0.23, 1, 0.32, 1)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] tabular-nums text-white/60">
                  inner {innerRadius}px
                </span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    mode === "optical" ? "bg-[#30A46C]" : "bg-[#E5484D]"
                  }`}
                />
              </div>
              <div>
                <p className="text-[13px] font-medium leading-4">
                  Nested surface
                </p>
                <p className="mt-0.5 text-[11px] text-white/60">
                  {mode === "optical"
                    ? "Parallel corner gap"
                    : "Pinched diagonal corner"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2.4x Corner Loupe */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[12px] bg-[var(--ink-2)] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--ink-10)]">
              Corner zoom
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-10)]">
              2.4×
            </span>
          </div>

          <div className="relative mt-2 h-[118px] w-full overflow-hidden rounded-[8px] bg-white shadow-[0_0_0_1px_rgb(28_27_25_/_0.07)]">
            <svg
              viewBox="0 0 132 118"
              className="h-full w-full"
              aria-label="Magnified top-left corner geometry"
            >
              {/* Subtle drafting grid */}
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
                    stroke="rgba(28,27,25,0.05)"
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
                fill="#FFFFFF"
                stroke="#1C1B19"
                strokeOpacity="0.24"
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
                fill="#1C1B19"
                fillOpacity="0.92"
                style={{
                  transition: `rx ${200 * timeScale}ms cubic-bezier(0.23, 1, 0.32, 1), ry ${200 * timeScale}ms cubic-bezier(0.23, 1, 0.32, 1)`,
                }}
              />

              {/* Center-of-curvature crosshair */}
              <circle
                cx={14 + rOut}
                cy={14 + rOut}
                r="2.5"
                fill={mode === "optical" ? "#30A46C" : "#E5484D"}
              />
              {mode === "naive" && (
                <circle
                  cx={14 + padPx + rIn}
                  cy={14 + padPx + rIn}
                  r="2.5"
                  fill="#E5484D"
                  fillOpacity="0.45"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Sliders: direct 1:1 tracking (no transition on drag) */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <label className="block">
          <div className="mb-1.5 flex items-center justify-between text-[12px]">
            <span className="text-[var(--ink-11)]">Outer radius</span>
            <span className="font-mono tabular-nums text-[var(--ink-12)]">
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
          <div className="mb-1.5 flex items-center justify-between text-[12px]">
            <span className="text-[var(--ink-11)]">Padding</span>
            <span className="font-mono tabular-nums text-[var(--ink-12)]">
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

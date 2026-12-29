"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type RadiusMode = "naive" | "optical";

const MODES: { id: RadiusMode; label: string }[] = [
  { id: "naive", label: "Same radius" },
  { id: "optical", label: "Concentric" },
];

const MIN_RADIUS = 12;
const MAX_RADIUS = 44;
const MIN_PAD = 6;
const MAX_PAD = 22;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function NestedRadiusLabExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const outerCardRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<RadiusMode>("optical");
  const [showGuides, setShowGuides] = useState(true);
  const [outerRadius, setOuterRadius] = useState(30);
  const [padding, setPadding] = useState(12);
  const [isDraggingCorner, setIsDraggingCorner] = useState(false);

  const innerRadius =
    mode === "optical" ? Math.max(0, outerRadius - padding) : outerRadius;

  // Exact geometry: at 45deg, concentric gap = pad, while same-radius gap swells to pad * sqrt(2) (+41%)
  const diagonalGap =
    mode === "optical" ? padding : Number((padding * Math.SQRT2).toFixed(1));
  const bulgePercent =
    mode === "optical" ? 0 : Math.round((Math.SQRT2 - 1) * 100);

  // Diagonal 45deg points for SVG corner geometry
  const invSqrt2 = Math.SQRT1_2;
  const outerArcX = outerRadius * (1 - invSqrt2);
  const outerArcY = outerRadius * (1 - invSqrt2);
  const innerCenterX = padding + innerRadius;
  const innerCenterY = padding + innerRadius;
  const innerArcX = innerCenterX - innerRadius * invSqrt2;
  const innerArcY = innerCenterY - innerRadius * invSqrt2;

  // Figma-style direct manipulation: drag the top-left corner handle diagonally to adjust outer radius
  function handleCornerPointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCorner(true);
  }

  function handleCornerPointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!isDraggingCorner || !outerCardRef.current) return;
    const rect = outerCardRef.current.getBoundingClientRect();
    const dx = e.clientX - rect.left;
    const dy = e.clientY - rect.top;
    // Project pointer onto 45deg diagonal (center of curvature sits at (R, R))
    const projected = Math.round((dx + dy) / 2);
    setOuterRadius(clamp(projected, MIN_RADIUS, MAX_RADIUS));
  }

  function handleCornerPointerUp(e: PointerEvent<HTMLButtonElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingCorner(false);
  }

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

  const radiusPct = `${((outerRadius - MIN_RADIUS) / (MAX_RADIUS - MIN_RADIUS)) * 100}%`;
  const padPct = `${((padding - MIN_PAD) / (MAX_PAD - MIN_PAD)) * 100}%`;

  // Disable border-radius transition while actively dragging for 1:1 pointer tracking
  const radiusTransition = isDraggingCorner
    ? "none"
    : `border-radius ${220 * timeScale}ms var(--ease-out)`;

  return (
    <div className="craft-bezel w-full max-w-[460px]">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top specimen stage */}
        <div className="relative flex flex-col items-center justify-center bg-[var(--color-bg-subtle)] px-6 pb-5 pt-7">
          {/* Live telemetry pill above card: proves the +41% corner bulge mathematically */}
          <div className="mb-4 flex w-full items-center justify-between font-mono text-[0.6875rem] leading-none tabular-nums">
            <span className="text-[var(--color-text-muted)]">
              Edge{" "}
              <span className="text-[var(--color-text-primary)]">
                {padding}px
              </span>
              <span aria-hidden="true" className="mx-1.5 opacity-40">
                ·
              </span>
              Corner{" "}
              <span
                className={
                  mode === "optical"
                    ? "text-[var(--color-text-primary)]"
                    : "text-[var(--color-status-danger-fg)]"
                }
              >
                {diagonalGap}px
              </span>
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
                mode === "optical"
                  ? "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]"
                  : "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]"
              }`}
            >
              {mode === "optical" ? "0% drift" : `+${bulgePercent}% bulge`}
            </span>
          </div>

          {/* Real tactile nested media card (outer shell + inner rich artwork surface) */}
          <div
            ref={outerCardRef}
            className="relative w-full bg-[var(--color-bg-surface)] shadow-[var(--ring-control-hover)] select-none"
            style={{
              borderRadius: `${outerRadius}px`,
              padding: `${padding}px`,
            }}
          >
            {/* Interactive Figma-style corner radius drag handle */}
            <button
              type="button"
              onPointerDown={handleCornerPointerDown}
              onPointerMove={handleCornerPointerMove}
              onPointerUp={handleCornerPointerUp}
              onPointerCancel={handleCornerPointerUp}
              aria-label={`Drag to adjust outer radius, currently ${outerRadius} pixels`}
              title="Drag corner to adjust radius"
              style={{
                left: `${outerRadius}px`,
                top: `${outerRadius}px`,
              }}
              className={`group/handle absolute z-30 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize items-center justify-center rounded-full focus-visible:outline-2 ${
                showGuides ? "opacity-100" : "opacity-0 hover:opacity-100 focus-visible:opacity-100"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full border-[1.5px] border-white transition-transform duration-150 [transition-timing-function:var(--ease-out)] ${
                  isDraggingCorner
                    ? "scale-125 bg-[var(--color-guide-line)]"
                    : mode === "optical"
                      ? "bg-[var(--color-thumb-accent)] group-hover/handle:scale-125"
                      : "bg-[var(--color-status-danger-dot)] group-hover/handle:scale-125"
                }`}
              />
            </button>

            {/* Precision corner geometry overlay */}
            {showGuides && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
              >
                {/* Outer corner arc */}
                <path
                  d={`M 0 ${outerRadius} A ${outerRadius} ${outerRadius} 0 0 1 ${outerRadius} 0`}
                  fill="none"
                  stroke="var(--color-guide-line)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                {/* Inner corner arc */}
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
                {/* Diagonal gap segment connecting outer arc to inner arc */}
                <line
                  x1={outerArcX}
                  y1={outerArcY}
                  x2={innerArcX}
                  y2={innerArcY}
                  stroke="var(--color-guide-line)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                {/* Dashed radius ray to outer center */}
                <line
                  x1={outerArcX}
                  y1={outerArcY}
                  x2={outerRadius}
                  y2={outerRadius}
                  stroke="var(--color-guide-line)"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="2.5 2.5"
                />
                {/* Second split center dot when Same radius is active */}
                {mode === "naive" && (
                  <circle
                    cx={innerCenterX}
                    cy={innerCenterY}
                    r="3.25"
                    fill="var(--color-status-danger-dot)"
                    fillOpacity="0.55"
                  />
                )}
                {/* Top padding gap caliper + pill */}
                <line
                  x1="50%"
                  y1="1"
                  x2="50%"
                  y2={Math.max(1, padding - 1)}
                  stroke="var(--color-guide-line)"
                  strokeWidth="1.25"
                />
              </svg>
            )}

            {/* Inner rich artwork card (atmospheric OKLCH gradient + crisp UI chrome) */}
            <div
              className="relative flex h-[176px] flex-col justify-between overflow-hidden p-4 text-white"
              style={{
                borderRadius: `${innerRadius}px`,
                transition: radiusTransition,
                background:
                  "radial-gradient(120% 110% at 15% 10%, oklch(0.34 0.085 255) 0%, oklch(0.2 0.025 260) 52%, oklch(0.14 0.01 70) 100%)",
                boxShadow: "inset 0 0 0 1px oklch(1 0 0 / 0.12)",
              }}
            >
              {/* Subtle specular ambient glow inside artwork */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-35 blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, oklch(0.66 0.18 350) 0%, transparent 70%)",
                }}
              />

              {/* Top metadata row right-aligned so top-left corner stays 100% clear for the drag handle */}
              <div className="relative z-10 flex items-center justify-end gap-2">
                <span className="font-mono text-[0.6875rem] leading-none tabular-nums text-white/60">
                  {mode === "optical" ? (
                    <>
                      {outerRadius} − {padding} ={" "}
                      <span className="text-white">{innerRadius}px</span>
                    </>
                  ) : (
                    <>
                      same = <span className="text-white">{innerRadius}px</span>
                    </>
                  )}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[0.625rem] leading-none tracking-[0.02em] text-white/80 backdrop-blur-xs">
                  R {innerRadius}
                </span>
              </div>

              {/* Bottom real mini-player row */}
              <div className="relative z-10 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.875rem] font-medium leading-[1.25] tracking-[-0.015em] text-white">
                    Midnight Study
                  </p>
                  <p className="mt-0.5 text-[0.75rem] leading-[1.3] text-white/65">
                    Concentric Geometry · 03:42
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-xs"
                >
                  <Play
                    strokeWidth={2}
                    className="ms-0.5 h-3.5 w-3.5 fill-current"
                  />
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
            Drag the top-left corner dot or scrub below
          </p>
        </div>

        {/* Bottom anchored control strip */}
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
                        className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--color-bg-surface)] shadow-[var(--ring-control)]"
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

          <div className="grid grid-cols-2 gap-5">
            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
                <span className="text-[var(--color-text-muted)]">Outer radius</span>
                <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                  {outerRadius}px
                </span>
              </div>
              <input
                type="range"
                min={MIN_RADIUS}
                max={MAX_RADIUS}
                step={1}
                value={outerRadius}
                onChange={(e) => setOuterRadius(Number(e.target.value))}
                style={{ "--slider-pct": radiusPct } as CSSProperties}
                className="craft-slider w-full"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
                <span className="text-[var(--color-text-muted)]">Padding</span>
                <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                  {padding}px
                </span>
              </div>
              <input
                type="range"
                min={MIN_PAD}
                max={MAX_PAD}
                step={1}
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value))}
                style={{ "--slider-pct": padPct } as CSSProperties}
                className="craft-slider w-full"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

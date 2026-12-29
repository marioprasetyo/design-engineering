"use client";

import {
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Compass,
  Layers,
  Play,
  Sliders,
} from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type Breakpoint = "desktop" | "compact" | "mobile";

const MIN_WIDTH = 292;
const MAX_WIDTH = 720;

const PRESETS: { label: string; width: number }[] = [
  { label: "Mobile", width: 320 },
  { label: "Compact", width: 472 },
  { label: "Desktop", width: 680 },
];

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Compass, active: true },
  { id: "layers", label: "Layers", icon: Layers, active: false },
  { id: "tokens", label: "Tokens", icon: Sliders, active: false },
] as const;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function getBreakpoint(width: number): Breakpoint {
  if (width >= 560) return "desktop";
  if (width >= 390) return "compact";
  return "mobile";
}

export default function ResizableContainerExperiment() {
  const { timeScale } = useStudioTimeScale();

  const [width, setWidth] = useState(680);
  const [dragging, setDragging] = useState(false);

  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(680);

  const bp = getBreakpoint(width);
  const layoutSpring = {
    type: "spring" as const,
    duration: 0.38 * timeScale,
    bounce: 0,
  };

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = width;
    setDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    // Centered container expands symmetrically, so 1px handle drag = 2px total width delta
    const delta = (e.clientX - dragStartXRef.current) * 2;
    setWidth(clamp(Math.round(dragStartWidthRef.current + delta), MIN_WIDTH, MAX_WIDTH));
  }

  function handlePointerUp(e: PointerEvent<HTMLButtonElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 select-none">
      {/* Live width & breakpoint indicator */}
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-mono text-[0.75rem] font-medium leading-none tabular-nums transition-colors duration-150 ${
            dragging
              ? "bg-[var(--color-thumb-accent)] text-white"
              : "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
          }`}
        >
          <span>{width}px</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="capitalize">{bp}</span>
        </span>

        <div className="inline-flex h-6 items-center rounded-full bg-[var(--color-bg-control)] p-[2px]">
          {PRESETS.map((preset) => {
            const active =
              (preset.label === "Mobile" && bp === "mobile") ||
              (preset.label === "Compact" && bp === "compact") ||
              (preset.label === "Desktop" && bp === "desktop");
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setWidth(preset.width)}
                className={`h-5 rounded-full px-2 text-[0.6875rem] font-medium leading-none transition-colors duration-150 ${
                  active
                    ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resizable container + right-edge drag rail */}
      <div
        className="relative flex max-w-full items-stretch"
        style={{
          width: `${width}px`,
          transition: dragging
            ? "none"
            : `width ${360 * timeScale}ms var(--ease-out)`,
        }}
      >
        <div className="craft-bezel w-full min-w-0">
          <div className="craft-bezel-inner overflow-hidden">
            {/* Window chrome */}
            <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-border-control)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-border-control)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--color-border-control)]" />
              </div>
              <span className="font-mono text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                studio.marioprstyo.pro
              </span>
              <span className="w-8" aria-hidden="true" />
            </div>

            {/* Adaptive inner shell */}
            <div
              className={`grid min-h-[268px] bg-[var(--color-bg-surface)] ${
                bp === "desktop"
                  ? "grid-cols-[148px_minmax(0,1fr)]"
                  : "grid-cols-1"
              }`}
            >
              {/* Navigation: sidebar on desktop -> horizontal rail on compact/mobile */}
              <motion.nav
                layout
                transition={layoutSpring}
                aria-label="Adaptive workspace navigation"
                className={
                  bp === "desktop"
                    ? "flex flex-col gap-1 border-e border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-2.5"
                    : "flex items-center gap-1 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-2.5 py-2"
                }
              >
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      transition={layoutSpring}
                      className={`inline-flex items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-[0.75rem] font-medium leading-none ${
                        item.active
                          ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                          : "text-[var(--color-text-muted)]"
                      }`}
                    >
                      <Icon
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      {bp !== "mobile" || item.active ? (
                        <span className="whitespace-nowrap">{item.label}</span>
                      ) : null}
                    </motion.div>
                  );
                })}
              </motion.nav>

              {/* Main content area */}
              <div className="flex min-w-0 flex-col justify-between gap-3 p-3.5">
                {/* Hero media banner adapts height & layout */}
                <motion.div
                  layout
                  transition={layoutSpring}
                  className={`relative flex overflow-hidden rounded-[10px] text-white ${
                    bp === "mobile"
                      ? "flex-row items-center justify-between gap-3 p-3"
                      : "min-h-[118px] flex-col justify-between p-4"
                  }`}
                  style={{
                    background:
                      "radial-gradient(120% 110% at 12% 10%, oklch(0.36 0.095 250) 0%, oklch(0.2 0.025 260) 56%, oklch(0.14 0.01 70) 100%)",
                    boxShadow: "inset 0 0 0 1px oklch(1 0 0 / 0.12)",
                  }}
                >
                  <div className="min-w-0">
                    <motion.p
                      layout="position"
                      transition={layoutSpring}
                      className="text-[0.875rem] font-medium leading-[1.25] tracking-[-0.015em]"
                    >
                      Motion &amp; Layout
                    </motion.p>
                    <motion.p
                      layout="position"
                      transition={layoutSpring}
                      className="mt-0.5 text-[0.75rem] leading-[1.35] text-white/65"
                    >
                      {bp === "mobile"
                        ? "Compact rail · 1 col"
                        : "Container-driven adaptive grid"}
                    </motion.p>
                  </div>

                  <motion.span
                    layout
                    transition={layoutSpring}
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-xs"
                  >
                    <Play
                      strokeWidth={2}
                      className="ms-0.5 h-3.5 w-3.5 fill-current"
                    />
                  </motion.span>
                </motion.div>

                {/* Adaptive metric tiles: 2 columns on desktop/compact -> stacked on mobile */}
                <div
                  className={`grid gap-2.5 ${
                    bp === "mobile" ? "grid-cols-1" : "grid-cols-2"
                  }`}
                >
                  <motion.div
                    layout
                    transition={layoutSpring}
                    className="flex items-center justify-between rounded-[9px] bg-[var(--color-bg-subtle)] px-3 py-2.5 shadow-[var(--ring-outer)]"
                  >
                    <div>
                      <p className="text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                        Frame budget
                      </p>
                      <p className="mt-1 font-mono text-[0.875rem] font-medium leading-none tabular-nums text-[var(--color-text-primary)]">
                        16.6ms
                      </p>
                    </div>
                    <ArrowUpRight
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
                    />
                  </motion.div>

                  <motion.div
                    layout
                    transition={layoutSpring}
                    className="flex items-center justify-between rounded-[9px] bg-[var(--color-bg-subtle)] px-3 py-2.5 shadow-[var(--ring-outer)]"
                  >
                    <div>
                      <p className="text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                        Breakpoint
                      </p>
                      <p className="mt-1 font-mono text-[0.875rem] font-medium leading-none capitalize text-[var(--color-text-primary)]">
                        {bp}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--color-status-positive-bg)] px-2 py-0.5 font-mono text-[0.625rem] font-medium leading-none text-[var(--color-status-positive-fg)]">
                      60fps
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right-edge tactile drag handle */}
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label={`Drag to resize container width, currently ${width} pixels`}
          title="Drag edge to resize container"
          className="group/edge absolute -end-5 top-1/2 flex h-16 w-4 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full focus-visible:outline-2"
        >
          <span
            className={`h-10 w-[5px] rounded-full transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
              dragging
                ? "h-12 bg-[var(--color-thumb-accent)]"
                : "bg-[var(--color-border-control)] group-hover/edge:h-12 group-hover/edge:bg-[var(--color-text-primary)]"
            }`}
          />
        </button>
      </div>
    </div>
  );
}

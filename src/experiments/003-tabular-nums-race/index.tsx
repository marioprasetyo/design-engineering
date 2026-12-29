"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type SpeedMode = "normal" | "fast";

const SPEEDS: { id: SpeedMode; label: string; factor: number }[] = [
  { id: "normal", label: "1×", factor: 1 },
  { id: "fast", label: "2×", factor: 2.2 },
];

function formatTimer(ms: number) {
  const totalCs = Math.floor(ms / 10);
  const cs = String(totalCs % 100).padStart(2, "0");
  const totalSec = Math.floor(totalCs / 100);
  const sec = String(totalSec % 60).padStart(2, "0");
  const min = String(Math.floor(totalSec / 60) % 60).padStart(2, "0");
  return `${min}:${sec}.${cs}`;
}

function formatPrice(ms: number) {
  // Cycles through narrow (1, 7) and wide (0, 8, 4) digits rapidly to expose proportional jitter
  const cents = 111011 + Math.floor(ms * 0.47);
  const dollars = Math.floor(cents / 100);
  const rem = String(cents % 100).padStart(2, "0");
  return `$${dollars.toLocaleString("en-US")}.${rem}`;
}

export default function TabularNumsRaceExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState<SpeedMode>("normal");
  const [showGuides, setShowGuides] = useState(true);
  const [elapsedMs, setElapsedMs] = useState(11840);
  const [jitterPx, setJitterPx] = useState(0);

  const propSpanRef = useRef<HTMLSpanElement>(null);
  const widthBoundsRef = useRef<{ min: number; max: number } | null>(null);

  const speedFactor = SPEEDS.find((s) => s.id === speed)?.factor ?? 1;

  useEffect(() => {
    if (!running) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      // Respect studio 0.25x slow-mo timeScale so automated 60fps recording stays exact 1x
      setElapsedMs((prev) => prev + (dt * speedFactor) / timeScale);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running, speedFactor, timeScale]);

  // Measure real horizontal layout shift of the proportional row
  useEffect(() => {
    const el = propSpanRef.current;
    if (!el) return;
    const w = el.getBoundingClientRect().width;
    if (w <= 0) return;

    if (!widthBoundsRef.current) {
      widthBoundsRef.current = { min: w, max: w };
    } else {
      widthBoundsRef.current.min = Math.min(widthBoundsRef.current.min, w);
      widthBoundsRef.current.max = Math.max(widthBoundsRef.current.max, w);
    }
    const delta = Math.round(
      (widthBoundsRef.current.max - widthBoundsRef.current.min) * 10
    ) / 10;
    setJitterPx(delta);
  }, [elapsedMs]);

  function handleReset() {
    widthBoundsRef.current = null;
    setJitterPx(0);
    setElapsedMs(11110);
  }

  function handleSpeedKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % SPEEDS.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + SPEEDS.length) % SPEEDS.length;
    if (nextIndex !== null) {
      e.preventDefault();
      setSpeed(SPEEDS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  const timerText = formatTimer(elapsedMs);
  const priceText = formatPrice(elapsedMs);

  return (
    <div className="craft-bezel w-full max-w-[460px]">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top specimen stage: Side-by-side live Proportional vs Tabular comparison */}
        <div className="space-y-3 bg-[var(--color-bg-subtle)] p-5">
          {/* Row 1: Proportional (default sans-serif — jitters horizontally) */}
          <div className="rounded-[10px] bg-[var(--color-bg-surface)] px-4 py-3.5 shadow-[var(--ring-control)]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                proportional-nums
              </span>
              <span className="rounded-full bg-[var(--color-status-danger-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium leading-none tabular-nums text-[var(--color-status-danger-fg)]">
                ±{jitterPx.toFixed(1)}px shift
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div className="relative inline-flex items-baseline gap-1.5">
                {showGuides && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-y-1 end-0 w-px bg-[var(--color-status-danger-dot)]/60"
                  />
                )}
                <span
                  ref={propSpanRef}
                  className="font-sans text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-[var(--color-text-primary)]"
                  style={{ fontVariantNumeric: "proportional-nums" }}
                >
                  {timerText}
                </span>
                <span className="rounded-[4px] bg-[var(--color-bg-control)] px-1.5 py-0.5 font-mono text-[0.625rem] leading-none text-[var(--color-text-muted)]">
                  s
                </span>
              </div>

              <span
                className="font-sans text-[0.9375rem] font-medium leading-none text-[var(--color-text-secondary)]"
                style={{ fontVariantNumeric: "proportional-nums" }}
              >
                {priceText}
              </span>
            </div>
          </div>

          {/* Row 2: Tabular (font-variant-numeric: tabular-nums — locked zero shift) */}
          <div className="rounded-[10px] bg-[var(--color-bg-surface)] px-4 py-3.5 shadow-[var(--ring-control)]">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[0.6875rem] leading-none text-[var(--color-text-primary)]">
                tabular-nums
              </span>
              <span className="rounded-full bg-[var(--color-status-positive-bg)] px-2 py-0.5 font-mono text-[0.6875rem] font-medium leading-none tabular-nums text-[var(--color-status-positive-fg)]">
                0.0px shift
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <div className="relative inline-flex items-baseline gap-1.5">
                {showGuides && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-y-1 end-0 w-px bg-[var(--color-guide-line)]/70"
                  />
                )}
                <span
                  className="font-sans text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-[var(--color-text-primary)]"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  {timerText}
                </span>
                <span className="rounded-[4px] bg-[var(--color-bg-control)] px-1.5 py-0.5 font-mono text-[0.625rem] leading-none text-[var(--color-text-muted)]">
                  s
                </span>
              </div>

              <span
                className="font-sans text-[0.9375rem] font-medium leading-none text-[var(--color-text-secondary)]"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {priceText}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom anchored control strip */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              className="craft-btn hit-expand inline-flex h-8 items-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[0.75rem] font-medium leading-none whitespace-nowrap"
            >
              {running ? (
                <Pause
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
              ) : (
                <Play
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="ms-0.5 h-3.5 w-3.5 shrink-0 fill-current"
                />
              )}
              <span>{running ? "Pause" : "Resume"}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="craft-ghost hit-expand inline-flex h-8 w-8 items-center justify-center rounded-[8px]"
            >
              <RotateCcw
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="relative inline-flex h-[30px] items-center rounded-[8px] bg-[var(--color-bg-control)] p-[3px]"
              role="tablist"
              aria-label="Ticker speed"
            >
              {SPEEDS.map((item, index) => {
                const active = speed === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setSpeed(item.id)}
                    onKeyDown={(e) => handleSpeedKeyDown(e, index)}
                    className={`relative z-10 h-[24px] rounded-[5px] px-2.5 font-mono text-[0.75rem] font-medium leading-none tabular-nums whitespace-nowrap transition-colors duration-150 [transition-timing-function:var(--ease-out)] ${
                      active
                        ? "text-[var(--color-text-primary)]"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`tnum-speed-pill-${uid}`}
                        transition={{
                          type: "spring",
                          duration: 0.35 * timeScale,
                          bounce: 0,
                        }}
                        className="absolute inset-0 -z-10 rounded-[5px] bg-[var(--color-bg-surface)] shadow-[var(--ring-control)]"
                      />
                    )}
                    {item.label}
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
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Pause, Play, Plus } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type AlignMode = "geometric" | "optical";

const MODES: { id: AlignMode; label: string }[] = [
  { id: "geometric", label: "Geometric" },
  { id: "optical", label: "Optical" },
];

export default function OpticalButtonPaddingExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [mode, setMode] = useState<AlignMode>("optical");
  const [showGuides, setShowGuides] = useState(true);
  const [offsetPx, setOffsetPx] = useState(4);
  const [published, setPublished] = useState(false);
  const [playing, setPlaying] = useState(false);

  const basePad = 18;
  const iconSidePad = mode === "optical" ? basePad - offsetPx : basePad;
  const secondaryTextPad = basePad - 2;
  const secondaryIconPad = Math.max(8, iconSidePad - 2);
  const playShift = mode === "optical" ? 2 : 0;

  function handlePublish() {
    setPublished(true);
    window.setTimeout(() => setPublished(false), 1200);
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

  const padTransition = `padding ${220 * timeScale}ms var(--ease-out)`;
  const widthTransition = `width ${220 * timeScale}ms var(--ease-out)`;
  const transformTransition = `transform ${220 * timeScale}ms var(--ease-out)`;
  const offsetPct = `${((offsetPx - 1) / (6 - 1)) * 100}%`;

  return (
    <div className="craft-bezel w-full max-w-[460px] select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top specimen stage */}
        <div className="flex flex-col items-center justify-center gap-6 bg-[var(--color-bg-subtle)] px-6 pb-7 pt-6">
          {/* Minimal live telemetry row */}
          <div className="flex w-full items-center justify-between font-mono text-[0.6875rem] leading-none tabular-nums">
            <span className="text-[var(--color-text-muted)]">
              Icon{" "}
              <span className="text-[var(--color-text-primary)]">
                {iconSidePad}px
              </span>
              <span aria-hidden="true" className="mx-1.5 opacity-40">
                ·
              </span>
              Text{" "}
              <span className="text-[var(--color-text-primary)]">
                {basePad}px
              </span>
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
                mode === "optical"
                  ? "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]"
                  : "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]"
              }`}
            >
              {mode === "optical" ? `−${offsetPx}px optical` : "Equal pad"}
            </span>
          </div>

          {/* Minimal real floating action toolbar */}
          <div className="flex w-full flex-col items-center gap-4 py-1">
            {/* Primary leading-icon CTA button */}
            <button
              type="button"
              onClick={handlePublish}
              className="relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-[var(--color-accent-solid)] text-[0.9375rem] font-medium leading-none tracking-[-0.015em] text-[var(--color-accent-contrast)] transition-transform duration-150 [transition-timing-function:var(--ease-out)] active:scale-[0.96]"
              style={{
                paddingInlineStart: `${iconSidePad}px`,
                paddingInlineEnd: `${basePad}px`,
                transition: `${padTransition}, transform 150ms var(--ease-out)`,
              }}
            >
              {showGuides && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center border-e border-[var(--color-guide-line)]/65 bg-[var(--color-guide-line)]/26"
                  style={{ width: `${iconSidePad}px`, transition: widthTransition }}
                >
                  <span className="font-mono text-[0.5625rem] font-medium tabular-nums text-[var(--color-accent-contrast)]">
                    {iconSidePad}
                  </span>
                </span>
              )}

              {published ? (
                <Check
                  strokeWidth={2.25}
                  aria-hidden="true"
                  className="relative z-10 h-4 w-4 shrink-0"
                />
              ) : (
                <Plus
                  strokeWidth={2}
                  aria-hidden="true"
                  className="relative z-10 h-4 w-4 shrink-0"
                />
              )}
              <span className="relative z-10 whitespace-nowrap">
                {published ? "Published" : "Publish"}
              </span>

              {showGuides && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center border-s border-[var(--color-guide-line)]/65 bg-[var(--color-guide-line)]/26"
                  style={{ width: `${basePad}px` }}
                >
                  <span className="font-mono text-[0.5625rem] font-medium tabular-nums text-[var(--color-accent-contrast)]">
                    {basePad}
                  </span>
                </span>
              )}
            </button>

            {/* Real minimal secondary action bar: trailing arrow button + optical Play toggle */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-bg-surface)] p-1.5 shadow-[var(--ring-inner)]">
              <button
                type="button"
                onClick={handlePublish}
                className="relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full bg-[var(--color-bg-subtle)] text-[0.8125rem] font-medium leading-none tracking-[-0.01em] text-[var(--color-text-primary)] shadow-[var(--ring-outer)] transition-transform duration-150 [transition-timing-function:var(--ease-out)] hover:shadow-[var(--ring-control)] active:scale-[0.96]"
                style={{
                  paddingInlineStart: `${secondaryTextPad}px`,
                  paddingInlineEnd: `${secondaryIconPad}px`,
                  transition: `${padTransition}, transform 150ms var(--ease-out)`,
                }}
              >
                {showGuides && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 start-0 border-e border-[var(--color-guide-line)]/50 bg-[var(--color-guide-line)]/16"
                    style={{ width: `${secondaryTextPad}px` }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">
                  Preview
                </span>
                <ArrowRight
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="relative z-10 h-3.5 w-3.5 shrink-0"
                />
                {showGuides && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 end-0 border-s border-[var(--color-guide-line)]/50 bg-[var(--color-guide-line)]/16"
                    style={{
                      width: `${secondaryIconPad}px`,
                      transition: widthTransition,
                    }}
                  />
                )}
              </button>

              <button
                type="button"
                aria-label={playing ? "Pause preview" : "Play preview"}
                aria-pressed={playing}
                onClick={() => setPlaying((p) => !p)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] shadow-[var(--ring-outer)] transition-transform duration-150 [transition-timing-function:var(--ease-out)] hover:shadow-[var(--ring-control)] active:scale-[0.94]"
              >
                {showGuides && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-1.5 left-1/2 w-px -translate-x-1/2 bg-[var(--color-guide-line)]/45"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-1.5 top-1/2 h-px -translate-y-1/2 bg-[var(--color-guide-line)]/45"
                    />
                  </>
                )}
                {playing ? (
                  <Pause
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="relative z-10 h-3.5 w-3.5 fill-current"
                  />
                ) : (
                  <Play
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="relative z-10 h-3.5 w-3.5 fill-current"
                    style={{
                      transform: `translateX(${playShift}px)`,
                      transition: transformTransition,
                    }}
                  />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom anchored control strip — identical craft cadence to Day 001 */}
        <div className="space-y-3.5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div
              className="relative inline-flex h-[32px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
              role="tablist"
              aria-label="Button padding alignment mode"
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
                        layoutId={`opt-pad-pill-${uid}`}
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

          <label className="block">
            <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
              <span className="text-[var(--color-text-muted)]">
                Icon-side trim
              </span>
              <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                −{offsetPx}px
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={offsetPx}
              onChange={(e) => setOffsetPx(Number(e.target.value))}
              style={{ "--slider-pct": offsetPct } as CSSProperties}
              className="craft-slider w-full"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

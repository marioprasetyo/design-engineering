"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Gauge,
  RotateCcw,
  Ruler,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  type ExperimentMeta,
  type StudioBackdrop,
} from "@/experiments/types";
import { getExperimentBySlug } from "@/experiments/registry";
import { CopyButton } from "./copy-button";
import { StudioContext } from "./studio-context";

const BACKDROPS: { id: StudioBackdrop; label: string; className: string }[] = [
  { id: "light", label: "Light", className: "bg-[var(--color-bg-stage-light)]" },
  { id: "paper", label: "Paper", className: "bg-[var(--color-bg-stage-paper)]" },
  { id: "dark", label: "Dark", className: "bg-[var(--color-bg-stage-dark)]" },
  { id: "grid", label: "Grid", className: "studio-dot-grid" },
];

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(isoDate: string) {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return DATE_FORMATTER.format(parsed);
}

interface RecordingStageProps {
  meta: ExperimentMeta;
}

export function RecordingStage({ meta }: RecordingStageProps) {
  const entry = getExperimentBySlug(meta.slug);
  const ExperimentComponent = entry?.Component;

  const [backdrop, setBackdrop] = useState<StudioBackdrop>(
    meta.defaultBackdrop ?? "light"
  );
  const [cleanMode, setCleanMode] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [takeKey, setTakeKey] = useState(0);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const timeScale = slowMo ? 4 : 1;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === "c") {
        setCleanMode((v) => !v);
      } else if (key === "escape" && cleanMode) {
        setCleanMode(false);
      } else if (key === "r") {
        setTakeKey((k) => k + 1);
      } else if (key === "s") {
        setShowSpec((v) => !v);
      } else if (key === "m") {
        setSlowMo((v) => !v);
      } else if (key === "b") {
        setBackdrop((current) => {
          const idx = BACKDROPS.findIndex((b) => b.id === current);
          return BACKDROPS[(idx + 1) % BACKDROPS.length].id;
        });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cleanMode]);

  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];
  const isDarkStage = backdrop === "dark";

  if (!ExperimentComponent) {
    return null;
  }

  const stageStyle = {
    "--time-scale": timeScale,
  } as CSSProperties;

  return (
    <div
      className={`min-h-dvh transition-[background-color] duration-200 [transition-timing-function:var(--ease-out)] ${
        cleanMode
          ? isDarkStage
            ? "flex flex-col items-center justify-center bg-[var(--color-bg-capture-dark)] px-4 py-8 sm:px-6"
            : "flex flex-col items-center justify-center bg-[var(--color-bg-capture-light)] px-4 py-8 sm:px-6"
          : "px-4 pb-20 pt-6 sm:px-8"
      }`}
    >
      <a href="#recording-stage" className="skip-link">
        Skip to recording stage
      </a>

      <div
        className={
          cleanMode ? "w-full max-w-[1120px]" : "mx-auto max-w-[1040px]"
        }
      >
        {!cleanMode && (
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                className="craft-btn hit-expand inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
              >
                <ArrowLeft
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                />
                <span>Gallery</span>
              </Link>
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--color-text-muted)]">
                  Day {meta.day}
                </span>
                <span
                  aria-hidden="true"
                  className="text-[var(--color-border-control)]"
                >
                  /
                </span>
                <h1 className="min-w-0 text-[0.875rem] font-medium leading-[1.3] text-balance text-[var(--color-text-primary)]">
                  {meta.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex h-8 items-center rounded-full bg-[var(--color-bg-control)] p-[3px]"
                role="group"
                aria-label="Stage backdrop"
              >
                {BACKDROPS.map((item) => {
                  const selected = item.id === backdrop;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setBackdrop(item.id)}
                      className={`h-[26px] rounded-full px-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color] duration-150 [transition-timing-function:var(--ease-out)] ${
                        selected
                          ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--shadow-control)]"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-pressed={slowMo}
                onClick={() => setSlowMo((v) => !v)}
                className={`craft-btn hit-expand inline-flex h-8 items-center gap-1.5 rounded-full ps-2.5 pe-3 font-mono text-[0.75rem] leading-none tabular-nums whitespace-nowrap ${
                  slowMo
                    ? "text-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)]"
                }`}
                title="Toggle 0.25× slow-motion QA mode (M)"
              >
                <Gauge
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>{slowMo ? "0.25×" : "1×"}</span>
              </button>

              <button
                type="button"
                aria-pressed={showSpec}
                onClick={() => setShowSpec((v) => !v)}
                className={`craft-btn hit-expand inline-flex h-8 items-center gap-1.5 rounded-full ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap ${
                  showSpec
                    ? "text-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)]"
                }`}
                title="Show stage dimensions (S)"
              >
                <Ruler
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>Spec</span>
              </button>

              <button
                type="button"
                onClick={() => setTakeKey((k) => k + 1)}
                className="craft-btn hit-expand inline-flex h-8 items-center gap-1.5 rounded-full ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
                title="Reset take (R)"
              >
                <RotateCcw
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setCleanMode(true)}
                className="craft-btn-primary hit-expand inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
                title="Enter clean 16:9 capture mode (C)"
              >
                <Eye
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>Capture mode</span>
              </button>
            </div>
          </header>
        )}

        <main id="recording-stage" tabIndex={-1} className="focus:outline-none">
          {/* Exact 16:9 X Recording Stage on desktop; auto-height on narrow mobile so controls never clip */}
          <section
            ref={stageRef}
            style={stageStyle}
            data-slow-mo={slowMo ? "true" : undefined}
            aria-label="16:9 interactive recording stage"
            className={`relative flex w-full items-center justify-center overflow-hidden rounded-[16px] border border-transparent transition-[background-color,box-shadow] duration-200 [transition-timing-function:var(--ease-out)] md:aspect-video ${
              activeBackdrop.className
            } ${
              isDarkStage
                ? "shadow-[var(--shadow-stage-dark)]"
                : "shadow-[var(--shadow-card)]"
            }`}
          >
            {(showSpec || slowMo) && stageSize.width > 0 && (
              <div className="pointer-events-none absolute end-3 top-3 z-10 flex items-center gap-1.5 sm:end-4 sm:top-4">
                {slowMo && (
                  <div
                    className={`rounded-full px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums whitespace-nowrap ${
                      isDarkStage
                        ? "bg-[var(--color-badge-slowmo-dark-bg)] text-[var(--color-badge-slowmo-dark-fg)] ring-1 ring-[var(--color-badge-slowmo-dark-ring)]"
                        : "bg-[var(--color-accent-solid)] text-[var(--color-accent-contrast)]"
                    }`}
                  >
                    0.25× slow motion
                  </div>
                )}
                {showSpec && (
                  <div
                    className={`rounded-full px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums whitespace-nowrap ${
                      isDarkStage
                        ? "bg-white/10 text-[var(--color-text-on-dark)] ring-1 ring-white/15"
                        : "bg-[var(--color-accent-solid)] text-[var(--color-accent-contrast)]"
                    }`}
                  >
                    {stageSize.height > 0 &&
                    Math.abs(stageSize.width / stageSize.height - 16 / 9) < 0.05
                      ? "16:9 · "
                      : ""}
                    {stageSize.width}×{stageSize.height}px
                  </div>
                )}
              </div>
            )}

            <StudioContext.Provider value={{ timeScale, slowMo }}>
              <MotionConfig reducedMotion="user">
                <div
                  key={takeKey}
                  className={`flex h-full w-full items-center justify-center p-4 sm:p-10 ${
                    showSpec || slowMo ? "pt-12 md:pt-10" : ""
                  }`}
                >
                  <ExperimentComponent />
                </div>
              </MotionConfig>
            </StudioContext.Provider>
          </section>

          {cleanMode ? (
            <div className="mt-4 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setCleanMode(false)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[0.75rem] font-medium leading-none transition-opacity duration-150 hover:opacity-100 ${
                  isDarkStage
                    ? "bg-white/10 text-[var(--color-text-on-dark)] opacity-75"
                    : "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] opacity-75 shadow-[var(--shadow-control)]"
                }`}
              >
                <EyeOff
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>Exit capture mode (C or Esc)</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              {/* Left: Study notes & shortcuts */}
              <section
                aria-labelledby="study-notes-heading"
                className="craft-card rounded-[12px] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-5 items-center rounded-full bg-[var(--color-bg-control)] px-2 text-[0.6875rem] font-medium leading-none whitespace-nowrap text-[var(--color-text-secondary)]">
                    {CATEGORY_LABELS[meta.category]}
                  </span>
                  <time
                    dateTime={meta.date}
                    className="font-mono text-[0.75rem] tabular-nums text-[var(--color-text-muted)]"
                  >
                    {formatDate(meta.date)}
                  </time>
                </div>

                <h2
                  id="study-notes-heading"
                  className="mt-3 text-[1rem] font-medium leading-[1.3] text-balance text-[var(--color-text-primary)]"
                >
                  {meta.title}
                </h2>
                <p className="mt-1.5 max-w-[65ch] text-[0.875rem] leading-[1.55] text-pretty text-[var(--color-text-secondary)]">
                  {meta.summary}
                </p>

                {meta.xPostUrl && (
                  <a
                    href={meta.xPostUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="craft-btn mt-4 inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none"
                  >
                    <span>Read post on X</span>
                    <ArrowUpRight
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                    />
                  </a>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border-subtle)] pt-4 text-[0.75rem] text-[var(--color-text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                      C
                    </kbd>
                    <span>Capture</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                      M
                    </kbd>
                    <span>0.25× slow motion</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                      R
                    </kbd>
                    <span>Reset</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                      B
                    </kbd>
                    <span>Backdrop</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                      S
                    </kbd>
                    <span>Spec</span>
                  </span>
                </div>
              </section>

              {/* Right: Copyable snippet */}
              {meta.snippet && (
                <section
                  aria-labelledby="snippet-heading"
                  className="craft-card flex min-w-0 flex-col rounded-[12px] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2
                      id="snippet-heading"
                      className="min-w-0 text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]"
                    >
                      {meta.snippet.label}
                    </h2>
                    <CopyButton text={meta.snippet.code} label="Copy code" />
                  </div>
                  <pre
                    tabIndex={0}
                    role="region"
                    aria-label={meta.snippet.label}
                    className="mt-3 flex-1 overflow-x-auto rounded-[8px] bg-[var(--color-bg-subtle)] p-3.5 font-mono text-[0.75rem] leading-[1.6] text-[var(--color-text-primary)]"
                  >
                    <code>{meta.snippet.code}</code>
                  </pre>
                </section>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

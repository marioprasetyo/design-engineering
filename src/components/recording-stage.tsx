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
  { id: "light", label: "Light", className: "bg-[#F4F4F2]" },
  { id: "paper", label: "Paper", className: "bg-white" },
  { id: "dark", label: "Dark", className: "bg-[#0B0B0C]" },
  { id: "grid", label: "Grid", className: "studio-dot-grid" },
];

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
      className={`min-h-screen transition-colors duration-200 [transition-timing-function:var(--ease-out)] ${
        cleanMode
          ? isDarkStage
            ? "flex flex-col items-center justify-center bg-[#060607] px-6 py-8"
            : "flex flex-col items-center justify-center bg-[#EAEAE6] px-6 py-8"
          : "px-5 pb-20 pt-6 sm:px-8"
      }`}
    >
      <div
        className={
          cleanMode ? "w-full max-w-[1120px]" : "mx-auto max-w-[1040px]"
        }
      >
        {!cleanMode && (
          <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-full pl-2.5 pr-3 text-[12px] font-medium tracking-[-0.01em]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[var(--ink-10)]" />
                <span>Gallery</span>
              </Link>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-[var(--ink-10)]">
                  Day {meta.day}
                </span>
                <span className="text-[var(--ink-7)]">/</span>
                <h1 className="text-[13px] font-medium text-[var(--ink-12)]">
                  {meta.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex h-8 items-center rounded-full bg-[var(--ink-3)] p-0.5"
                role="group"
                aria-label="Stage backdrop"
              >
                {BACKDROPS.map((item) => {
                  const selected = item.id === backdrop;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBackdrop(item.id)}
                      className={`h-7 rounded-full px-2.5 text-[12px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                        selected
                          ? "bg-white text-[var(--ink-12)] shadow-[var(--shadow-button)]"
                          : "text-[var(--ink-10)] hover:text-[var(--ink-12)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSlowMo((v) => !v)}
                className={`tactile-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[12px] tabular-nums ${
                  slowMo
                    ? "text-[var(--ink-12)] ring-1 ring-[var(--ink-12)]/20"
                    : "text-[var(--ink-10)]"
                }`}
                title="Toggle 0.25x slow-motion QA mode (M)"
              >
                <Gauge className="h-3.5 w-3.5" />
                <span>{slowMo ? "0.25×" : "1×"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSpec((v) => !v)}
                className={`tactile-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium tracking-[-0.01em] ${
                  showSpec ? "text-[var(--ink-12)]" : "text-[var(--ink-10)]"
                }`}
                title="Toggle stage dimension badge (S)"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>Spec</span>
              </button>

              <button
                type="button"
                onClick={() => setTakeKey((k) => k + 1)}
                className="tactile-btn inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium tracking-[-0.01em]"
                title="Reset take (R)"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[var(--ink-10)]" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setCleanMode(true)}
                className="tactile-btn-primary inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium tracking-[-0.01em]"
                title="Clean 16:9 capture mode (C)"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Capture mode</span>
              </button>
            </div>
          </header>
        )}

        {/* Exact 16:9 X Recording Stage */}
        <section
          ref={stageRef}
          style={stageStyle}
          data-slow-mo={slowMo ? "true" : undefined}
          aria-label="16:9 interactive recording stage"
          className={`relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[14px] transition-colors duration-200 [transition-timing-function:var(--ease-out)] ${
            activeBackdrop.className
          } ${
            isDarkStage
              ? "shadow-[0_0_0_0.5px_rgb(255_255_255_/_0.12),0_12px_32px_-12px_rgb(0_0_0_/_0.65)]"
              : "shadow-[var(--shadow-card)]"
          }`}
        >
          {(showSpec || slowMo) && stageSize.width > 0 && (
            <div className="pointer-events-none absolute right-4 top-4 flex items-center gap-1.5">
              {slowMo && (
                <div
                  className={`rounded-full px-2.5 py-1 font-mono text-[11px] tabular-nums ${
                    isDarkStage
                      ? "bg-[#00A6F4]/20 text-[#7DD3FC] ring-1 ring-[#00A6F4]/40"
                      : "bg-[#1C1B19] text-white"
                  }`}
                >
                  0.25× slow-mo
                </div>
              )}
              {showSpec && (
                <div
                  className={`rounded-full px-2.5 py-1 font-mono text-[11px] tabular-nums ${
                    isDarkStage
                      ? "bg-white/10 text-white/80 ring-1 ring-white/15"
                      : "bg-[#1C1B19] text-white"
                  }`}
                >
                  16:9 · {stageSize.width}×{stageSize.height}px
                </div>
              )}
            </div>
          )}

          <StudioContext.Provider value={{ timeScale, slowMo }}>
            <MotionConfig reducedMotion="user">
              <div
                key={takeKey}
                className="flex h-full w-full items-center justify-center p-6 sm:p-10"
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
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-opacity hover:opacity-100 ${
                isDarkStage
                  ? "bg-white/10 text-white/70 opacity-60"
                  : "bg-black/5 text-[var(--ink-11)] opacity-60"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Exit capture mode (C or Esc)</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-[1fr_1.15fr]">
            {/* Left: Notes & shortcuts */}
            <div className="tactile-card rounded-[10px] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-5 items-center rounded-full bg-[var(--ink-3)] px-2 text-[11px] font-medium text-[var(--ink-11)]">
                  {CATEGORY_LABELS[meta.category]}
                </span>
                <span className="font-mono text-[12px] text-[var(--ink-10)]">
                  {meta.date}
                </span>
              </div>

              <h2 className="mt-3 text-[16px] font-medium leading-6 text-[var(--ink-12)]">
                {meta.title}
              </h2>
              <p className="mt-1.5 text-[13px] leading-5 text-[var(--ink-11)]">
                {meta.summary}
              </p>

              {meta.xPostUrl && (
                <a
                  href={meta.xPostUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="tactile-btn mt-4 inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium"
                >
                  <span>View X post</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-10)]" />
                </a>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--ink-4)] pt-4 text-[12px] text-[var(--ink-10)]">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--ink-3)] px-1 font-mono text-[11px] text-[var(--ink-12)]">
                    C
                  </kbd>
                  <span>Capture</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--ink-3)] px-1 font-mono text-[11px] text-[var(--ink-12)]">
                    M
                  </kbd>
                  <span>0.25× slow-mo</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--ink-3)] px-1 font-mono text-[11px] text-[var(--ink-12)]">
                    R
                  </kbd>
                  <span>Reset</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--ink-3)] px-1 font-mono text-[11px] text-[var(--ink-12)]">
                    B
                  </kbd>
                  <span>Backdrop</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--ink-3)] px-1 font-mono text-[11px] text-[var(--ink-12)]">
                    S
                  </kbd>
                  <span>Spec</span>
                </span>
              </div>
            </div>

            {/* Right: Copyable snippet */}
            {meta.snippet && (
              <div className="tactile-card flex flex-col rounded-[10px] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--ink-12)]">
                    {meta.snippet.label}
                  </span>
                  <CopyButton text={meta.snippet.code} label="Copy snippet" />
                </div>
                <pre className="mt-3 flex-1 overflow-x-auto rounded-[8px] bg-[var(--ink-2)] p-3.5 font-mono text-[12px] leading-[19px] text-[var(--ink-12)]">
                  <code>{meta.snippet.code}</code>
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

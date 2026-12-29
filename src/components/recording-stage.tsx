"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  EyeOff,
  Grid2x2,
  RotateCcw,
  Ruler,
  Terminal,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  type ExperimentMeta,
} from "@/experiments/types";
import { getExperimentBySlug } from "@/experiments/registry";
import { getSkillInstallCommand } from "@/lib/site";
import { CopyButton } from "./copy-button";
import { StudioContext } from "./studio-context";
import { ThemeToggle } from "./theme-toggle";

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
  skillMarkdown: string | null;
}

export function RecordingStage({ meta, skillMarkdown }: RecordingStageProps) {
  const entry = getExperimentBySlug(meta.slug);
  const ExperimentComponent = entry?.Component;

  const [showGrid, setShowGrid] = useState(meta.defaultBackdrop === "grid");
  const [cleanMode, setCleanMode] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [takeKey, setTakeKey] = useState(0);
  const [codeTab, setCodeTab] = useState<"snippet" | "skill">(
    meta.snippet ? "snippet" : "skill"
  );
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const codeTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const timeScale = slowMo ? 4 : 1;
  const installCommand = getSkillInstallCommand(meta.slug);

  const codeTabs: { id: "snippet" | "skill"; label: string }[] = [
    ...(meta.snippet ? [{ id: "snippet" as const, label: meta.snippet.label }] : []),
    ...(skillMarkdown ? [{ id: "skill" as const, label: "SKILL.md" }] : []),
  ];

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
    function onKeyDown(e: globalThis.KeyboardEvent) {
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
      } else if (key === "b" || key === "g") {
        setShowGrid((v) => !v);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cleanMode]);

  function handleCodeTabKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (codeTabs.length < 2) return;
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % codeTabs.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + codeTabs.length) % codeTabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = codeTabs.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      setCodeTab(codeTabs[nextIndex].id);
      codeTabRefs.current[nextIndex]?.focus();
    }
  }

  if (!ExperimentComponent) {
    return null;
  }

  const stageStyle = {
    "--time-scale": timeScale,
  } as CSSProperties;

  const activeCodeText =
    codeTab === "skill" && skillMarkdown
      ? skillMarkdown
      : (meta.snippet?.code ?? skillMarkdown ?? "");

  return (
    <div
      className={`min-h-dvh ${
        cleanMode
          ? "flex flex-col items-center justify-center bg-[var(--color-bg-capture)] px-4 py-8 sm:px-6"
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
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <Link
                href="/"
                aria-label="Back to index"
                className="craft-ghost hit-expand inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]"
              >
                <ArrowLeft
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
              </Link>
              <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--color-text-muted)]">
                {meta.day}
              </span>
              <span
                aria-hidden="true"
                className="text-[var(--color-border-control)]"
              >
                /
              </span>
              <h1 className="min-w-0 text-[0.8125rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
                {meta.title}
              </h1>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-pressed={showGrid}
                onClick={() => setShowGrid((v) => !v)}
                aria-label="Toggle stage dot grid"
                title="Toggle dot grid (G)"
                className={`craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-[7px] ${
                  showGrid
                    ? "bg-[var(--color-bg-control)] text-[var(--color-text-primary)]"
                    : ""
                }`}
              >
                <Grid2x2
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
              </button>

              <button
                type="button"
                aria-pressed={slowMo}
                onClick={() => setSlowMo((v) => !v)}
                aria-label={
                  slowMo ? "0.25× slow motion" : "1× playback speed"
                }
                title="Toggle 0.25× slow motion (M)"
                className={`craft-ghost hit-expand inline-flex h-7 items-center rounded-[7px] px-2 font-mono text-[0.75rem] leading-none tabular-nums whitespace-nowrap ${
                  slowMo
                    ? "bg-[var(--color-bg-control)] text-[var(--color-text-primary)]"
                    : ""
                }`}
              >
                {slowMo ? "0.25×" : "1×"}
              </button>

              <button
                type="button"
                aria-pressed={showSpec}
                onClick={() => setShowSpec((v) => !v)}
                aria-label="Show stage dimensions"
                title="Toggle dimensions (S)"
                className={`craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-[7px] ${
                  showSpec
                    ? "bg-[var(--color-bg-control)] text-[var(--color-text-primary)]"
                    : ""
                }`}
              >
                <Ruler
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
              </button>

              <button
                type="button"
                onClick={() => setTakeKey((k) => k + 1)}
                aria-label="Reset take"
                title="Reset take (R)"
                className="craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-[7px]"
              >
                <RotateCcw
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
              </button>

              <ThemeToggle />

              <span
                aria-hidden="true"
                className="mx-1 h-3.5 w-px bg-[var(--color-border-subtle)]"
              />

              <button
                type="button"
                onClick={() => setCleanMode(true)}
                title="Enter clean 16:9 capture mode (C)"
                className="craft-btn hit-expand inline-flex h-7 items-center rounded-[7px] px-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
              >
                Capture
              </button>
            </div>
          </header>
        )}

        <main id="recording-stage" tabIndex={-1} className="focus:outline-none">
          {/* Double-bezel 16:9 X Recording Stage — adapts cleanly to active Light/Dark theme */}
          <div className={cleanMode ? "" : "craft-bezel"}>
            <section
              ref={stageRef}
              style={stageStyle}
              data-slow-mo={slowMo ? "true" : undefined}
              aria-label="16:9 interactive recording stage"
              className={`relative flex w-full items-center justify-center overflow-hidden border border-[var(--color-border-subtle)] md:aspect-video ${
                cleanMode ? "rounded-[14px]" : "rounded-[10px]"
              } ${showGrid ? "studio-dot-grid" : "bg-[var(--color-bg-stage)]"}`}
            >
              {(showSpec || slowMo) && stageSize.width > 0 && (
                <div className="pointer-events-none absolute end-3 top-3 z-10 flex items-center gap-1.5 sm:end-4 sm:top-4">
                  {slowMo && (
                    <div className="rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums whitespace-nowrap text-[var(--color-text-primary)]">
                      0.25× slow motion
                    </div>
                  )}
                  {showSpec && (
                    <div className="rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums whitespace-nowrap text-[var(--color-text-secondary)]">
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
          </div>

          {cleanMode ? (
            <div className="mt-4 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setCleanMode(false)}
                className="craft-btn inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[0.75rem] font-medium leading-none opacity-75 transition-opacity duration-150 hover:opacity-100"
              >
                <EyeOff
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>Exit capture (C or Esc)</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Agent Skill CLI Install Bar */}
              <section
                aria-label="Install agent skill"
                className="craft-card flex flex-wrap items-center justify-between gap-3 rounded-[12px] px-4 py-3"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <Terminal
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
                  />
                  <code className="min-w-0 overflow-x-auto font-mono text-[0.75rem] leading-[1.4] whitespace-nowrap text-[var(--color-text-primary)]">
                    {installCommand}
                  </code>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <CopyButton text={installCommand} label="Copy command" />
                </div>
              </section>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
                {/* Left: Short study note & shortcuts */}
                <section
                  aria-labelledby="study-notes-heading"
                  className="craft-card flex flex-col justify-between rounded-[12px] p-5"
                >
                  <div>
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
                      className="mt-3 text-[0.9375rem] font-medium leading-[1.3] text-balance text-[var(--color-text-primary)]"
                    >
                      {meta.title}
                    </h2>
                    <p className="mt-1 text-[0.8125rem] leading-[1.5] text-pretty text-[var(--color-text-secondary)]">
                      {meta.summary}
                    </p>

                    {meta.xPostUrl && (
                      <a
                        href={meta.xPostUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="craft-btn mt-4 inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-2.5 text-[0.75rem] font-medium leading-none"
                      >
                        <span>View post on X</span>
                        <ArrowUpRight
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                        />
                      </a>
                    )}
                  </div>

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
                      <span>0.25×</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                        R
                      </kbd>
                      <span>Reset</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                        G
                      </kbd>
                      <span>Grid</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] bg-[var(--color-bg-control)] px-1 font-mono text-[0.6875rem] text-[var(--color-text-primary)]">
                        S
                      </kbd>
                      <span>Spec</span>
                    </span>
                  </div>
                </section>

                {/* Right: Code / SKILL.md viewer */}
                {codeTabs.length > 0 && (
                  <section
                    aria-label="Code and agent skill"
                    className="craft-card flex min-w-0 flex-col rounded-[12px] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className="inline-flex h-8 items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
                        role="tablist"
                        aria-label="Snippet view"
                      >
                        {codeTabs.map((tab, index) => {
                          const active = codeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              ref={(el) => {
                                codeTabRefs.current[index] = el;
                              }}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              tabIndex={active ? 0 : -1}
                              onClick={() => setCodeTab(tab.id)}
                              onKeyDown={(e) => handleCodeTabKeyDown(e, index)}
                              className={`h-[26px] rounded-[6px] px-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color,border-color] duration-150 [transition-timing-function:var(--ease-out)] ${
                                active
                                  ? "border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]"
                                  : "border border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      <CopyButton
                        text={activeCodeText}
                        label={codeTab === "skill" ? "Copy skill" : "Copy code"}
                      />
                    </div>

                    <pre
                      tabIndex={0}
                      role="region"
                      aria-label={
                        codeTab === "skill"
                          ? "Agent skill markdown"
                          : (meta.snippet?.label ?? "Code snippet")
                      }
                      className="mt-3 max-h-[260px] flex-1 overflow-auto rounded-[8px] bg-[var(--color-bg-subtle)] p-3.5 font-mono text-[0.75rem] leading-[1.6] text-[var(--color-text-primary)]"
                    >
                      <code>{activeCodeText}</code>
                    </pre>
                  </section>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

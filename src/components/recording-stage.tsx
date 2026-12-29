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
  Square,
  Terminal,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  type ExperimentMeta,
} from "@/experiments/types";
import { getExperimentBySlug } from "@/experiments/registry";
import { getSkillInstallCommand } from "@/lib/site";
import {
  StageRecorder,
  type RecordedClip,
  type RecorderProgress,
} from "@/lib/stage-recorder";
import { CopyButton } from "./copy-button";
import { ClipPreviewCard } from "./clip-preview-card";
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

const CLIP_DURATION_MS = 10_000;

interface RecordingStageProps {
  meta: ExperimentMeta;
  skillMarkdown: string | null;
}

export function RecordingStage({ meta, skillMarkdown }: RecordingStageProps) {
  const entry = getExperimentBySlug(meta.slug);
  const ExperimentComponent = entry?.Component;

  const stageRef = useRef<HTMLElement>(null);
  const recorderRef = useRef<StageRecorder | null>(null);
  const codeTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [showGrid, setShowGrid] = useState(meta.defaultBackdrop === "grid");
  const [cleanMode, setCleanMode] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [autoZoom, setAutoZoom] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState<RecorderProgress>({
    elapsedMs: 0,
    durationMs: CLIP_DURATION_MS,
    zoom: 1,
  });
  const [recordedClip, setRecordedClip] = useState<RecordedClip | null>(null);
  const [recordError, setRecordError] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<"snippet" | "skill">(
    meta.snippet ? "snippet" : "skill"
  );

  const timeScale = slowMo ? 4 : 1;
  const installCommand = getSkillInstallCommand(meta.slug);

  const codeTabs: { id: "snippet" | "skill"; label: string }[] = [
    ...(meta.snippet
      ? [{ id: "snippet" as const, label: meta.snippet.label }]
      : []),
    ...(skillMarkdown ? [{ id: "skill" as const, label: "SKILL.md" }] : []),
  ];

  // Stop active recording if component unmounts
  useEffect(() => {
    return () => {
      recorderRef.current?.stop();
    };
  }, []);

  // Revoke object URL whenever clip is replaced or component unmounts
  useEffect(() => {
    if (!recordedClip) return;
    return () => {
      URL.revokeObjectURL(recordedClip.url);
    };
  }, [recordedClip]);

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
      } else if (key === "m") {
        setSlowMo((v) => !v);
      } else if (key === "g") {
        setShowGrid((v) => !v);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cleanMode]);

  async function startRecording() {
    if (!stageRef.current || isRecording) return;
    setRecordError(null);

    if (recordedClip) {
      URL.revokeObjectURL(recordedClip.url);
      setRecordedClip(null);
    }

    const recorder = new StageRecorder({
      stageEl: stageRef.current,
      durationMs: CLIP_DURATION_MS,
      maxZoom: autoZoom ? 1.55 : 1,
      onProgress: (next) => setProgress(next),
      onComplete: (clip) => {
        setIsRecording(false);
        recorderRef.current = null;
        setRecordedClip(clip);
      },
      onError: (msg) => {
        setIsRecording(false);
        recorderRef.current = null;
        setRecordError(msg);
      },
    });

    recorderRef.current = recorder;
    const started = await recorder.start();
    if (started) {
      setIsRecording(true);
    } else {
      recorderRef.current = null;
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
  }

  function dismissClip() {
    if (recordedClip) {
      URL.revokeObjectURL(recordedClip.url);
      setRecordedClip(null);
    }
  }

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

  const progressPct = Math.min(
    100,
    (progress.elapsedMs / progress.durationMs) * 100
  );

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
                title="Toggle dot grid"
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
                title="Toggle 0.25× slow motion"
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
                aria-pressed={autoZoom}
                disabled={isRecording}
                onClick={() => setAutoZoom((v) => !v)}
                aria-label={
                  autoZoom
                    ? "Auto zoom on for recording"
                    : "Auto zoom off for recording"
                }
                title="Toggle automatic click/drag zoom during recording"
                className={`craft-ghost hit-expand inline-flex h-7 items-center rounded-[7px] px-2 text-[0.75rem] font-medium leading-none whitespace-nowrap ${
                  autoZoom
                    ? "text-[var(--color-text-primary)]"
                    : "text-[var(--color-text-muted)]"
                }`}
              >
                {autoZoom ? "Zoom" : "Static"}
              </button>

              <ThemeToggle />

              <span
                aria-hidden="true"
                className="mx-1 h-3.5 w-px bg-[var(--color-border-subtle)]"
              />

              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="craft-btn hit-expand inline-flex h-7 items-center gap-2 rounded-[7px] ps-2 pe-2.5 text-[0.75rem] font-medium leading-none whitespace-nowrap"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--color-status-danger-dot)]"
                  />
                  <span className="font-mono tabular-nums">
                    {(progress.elapsedMs / 1000).toFixed(1)}s
                  </span>
                  <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                    {progress.zoom.toFixed(2)}×
                  </span>
                  <Square
                    strokeWidth={2}
                    aria-hidden="true"
                    className="h-3 w-3 fill-current text-[var(--color-text-primary)]"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  title="Record a 10s 16:9 clip with automatic zoom-in / zoom-out"
                  className="craft-btn hit-expand inline-flex h-7 items-center gap-1.5 rounded-[7px] ps-2 pe-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--color-status-danger-dot)]"
                  />
                  <span>Rec 10s</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setCleanMode(true)}
                title="Enter clean 16:9 capture mode"
                className="craft-ghost hit-expand inline-flex h-7 items-center rounded-[7px] px-2 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
              >
                Capture
              </button>
            </div>
          </header>
        )}

        {/* Ultra-thin recording progress bar outside the 16:9 stage so it never leaks into the clip */}
        {isRecording && !cleanMode && (
          <div
            aria-hidden="true"
            className="mb-2 h-[2px] w-full overflow-hidden rounded-full bg-[var(--color-bg-control)]"
          >
            <div
              className="h-full bg-[var(--color-status-danger-dot)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {recordError && !cleanMode && (
          <p
            role="alert"
            className="mb-3 text-[0.75rem] text-[var(--color-status-danger-fg)]"
          >
            {recordError}
          </p>
        )}

        <main id="recording-stage" tabIndex={-1} className="focus:outline-none">
          {/* Double-bezel 16:9 X Recording Stage — adapts cleanly to active Light/Dark theme */}
          <div className={cleanMode ? "" : "craft-bezel"}>
            <section
              ref={stageRef}
              style={stageStyle}
              data-slow-mo={slowMo ? "true" : undefined}
              aria-label="16:9 interactive recording stage"
              className={`relative flex w-full items-center justify-center overflow-hidden shadow-[var(--ring-inner)] md:aspect-video ${
                cleanMode ? "rounded-[16px]" : "rounded-[13px]"
              } ${showGrid ? "studio-dot-grid" : "bg-[var(--color-bg-stage)]"}`}
            >
              {slowMo && (
                <div className="pointer-events-none absolute end-3 top-3 z-10 sm:end-4 sm:top-4">
                  <div className="rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums whitespace-nowrap text-[var(--color-text-primary)]">
                    0.25× slow motion
                  </div>
                </div>
              )}

              <StudioContext.Provider value={{ timeScale, slowMo }}>
                <MotionConfig reducedMotion="user">
                  <div
                    className={`flex h-full w-full items-center justify-center p-4 sm:p-10 ${
                      slowMo ? "pt-12 md:pt-10" : ""
                    }`}
                  >
                    <ExperimentComponent />
                  </div>
                </MotionConfig>
              </StudioContext.Provider>
            </section>
          </div>

          {/* Instant 10s Auto-Zoomed Clip Preview & Download */}
          {recordedClip && !cleanMode && (
            <ClipPreviewCard
              clip={recordedClip}
              slug={meta.slug}
              onRecordAgain={startRecording}
              onDismiss={dismissClip}
            />
          )}

          {cleanMode ? (
            <div className="mt-4 flex items-center justify-center gap-2">
              {isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="craft-btn inline-flex h-8 items-center gap-2 rounded-full ps-3 pe-3.5 text-[0.75rem] font-medium leading-none"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--color-status-danger-dot)]"
                  />
                  <span className="font-mono tabular-nums">
                    {(progress.elapsedMs / 1000).toFixed(1)}s / 10s
                  </span>
                  <Square
                    strokeWidth={2}
                    aria-hidden="true"
                    className="h-3 w-3 fill-current"
                  />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  className="craft-btn inline-flex h-8 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[0.75rem] font-medium leading-none"
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[var(--color-status-danger-dot)]"
                  />
                  <span>Rec 10s</span>
                </button>
              )}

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
                <span>Exit capture</span>
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Agent Skill CLI Install Bar */}
              <div className="craft-bezel">
                <section
                  aria-label="Install agent skill"
                  className="craft-bezel-inner flex flex-wrap items-center justify-between gap-3 px-4 py-3"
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
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]">
                {/* Left: Short study note */}
                <div className="craft-bezel">
                  <section
                    aria-labelledby="study-notes-heading"
                    className="craft-bezel-inner h-full p-5"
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
                  </section>
                </div>

                {/* Right: Code / SKILL.md viewer */}
                {codeTabs.length > 0 && (
                  <div className="craft-bezel min-w-0">
                    <section
                      aria-label="Code and agent skill"
                      className="craft-bezel-inner flex h-full min-w-0 flex-col p-5"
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
                                className={`h-[26px] rounded-[6px] px-2.5 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 [transition-timing-function:var(--ease-out)] ${
                                  active
                                    ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                                }`}
                              >
                                {tab.label}
                              </button>
                            );
                          })}
                        </div>

                        <CopyButton
                          text={activeCodeText}
                          label={
                            codeTab === "skill" ? "Copy skill" : "Copy code"
                          }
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
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

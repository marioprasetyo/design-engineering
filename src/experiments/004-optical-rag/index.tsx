"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { motion } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";

type RagMode = "default" | "optical";

const MODES: { id: RagMode; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "optical", label: "Optical" },
];

const MIN_COL = 244;
const MAX_COL = 344;
const DEFAULT_COL = 294;

const PARAGRAPH_WORDS = [
  "Good",
  "typography",
  "keeps",
  "the",
  "right",
  "edge",
  "of",
  "a",
  "paragraph",
  "calm",
  "and",
  "steady,",
  "guiding",
  "the",
  "eye",
  "smoothly",
  "from",
  "line",
  "to",
  "line",
  "without",
  "ever",
  "forcing",
  "justified",
  "rivers",
  "or",
  "leaving",
  "a",
  "lonely",
  "widow.",
];

// Short articles / prepositions that shouldn't dangle alone at the end of a line
const HANGING_WORDS = new Set(["a", "an", "the", "of", "in", "to", "or", "on"]);

interface SolvedLine {
  text: string;
  words: string[];
  widthPx: number;
  trackUnits: number; // -maxTrack .. +maxTrack (1/1000 em)
  wordSpacePct: number; // -maxTrack .. +maxTrack (%)
}

interface RagSolution {
  lines: SolvedLine[];
  spreadPct: number;
  hasWidow: boolean;
  maxUsedTrack: number;
  dentIndex: number;
}

interface MeasuredLineBox {
  top: number;
  right: number;
  height: number;
  words: number;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Measures words with Canvas 2D using the live computed font so the solver
 * runs deterministically at 60fps during resize without layout thrashing.
 */
function solveParagraphRag(
  words: string[],
  innerWidthPx: number,
  fontCss: string,
  fontSizePx: number,
  mode: RagMode,
  maxTrackUnits: number
): RagSolution {
  if (typeof document === "undefined" || innerWidthPx <= 0) {
    return {
      lines: [],
      spreadPct: 0,
      hasWidow: false,
      maxUsedTrack: 0,
      dentIndex: -1,
    };
  }

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      lines: [],
      spreadPct: 0,
      hasWidow: false,
      maxUsedTrack: 0,
      dentIndex: -1,
    };
  }

  ctx.font = fontCss;
  const spaceW = ctx.measureText(" ").width;
  const wordWidths = words.map((w) => ctx.measureText(w).width);

  const measureRange = (start: number, end: number) => {
    let total = 0;
    for (let i = start; i < end; i += 1) {
      total += wordWidths[i];
      if (i > start) total += spaceW;
    }
    return total;
  };

  let lineRanges: [number, number][] = [];

  if (mode === "default") {
    // Standard greedy browser wrapping
    let start = 0;
    while (start < words.length) {
      let end = start + 1;
      while (end < words.length && measureRange(start, end + 1) <= innerWidthPx) {
        end += 1;
      }
      lineRanges.push([start, end]);
      start = end;
    }
  } else {
    // Dynamic-programming optimal break solver:
    // Minimizes right-edge variance, forbids 1-word widows, penalizes dangling short words
    const n = words.length;
    const maxFlex = (maxTrackUnits / 1000) * fontSizePx;
    const targetRight = innerWidthPx * 0.92;

    const dp = new Array<number>(n + 1).fill(Infinity);
    const prev = new Array<number>(n + 1).fill(0);
    dp[0] = 0;

    for (let i = 0; i < n; i += 1) {
      if (!Number.isFinite(dp[i])) continue;
      for (let j = i + 1; j <= n; j += 1) {
        const wCount = j - i;
        const naturalW = measureRange(i, j);
        const charCount = words
          .slice(i, j)
          .reduce((acc, w) => acc + w.length, 0);
        // Tightest legally reachable width within -maxTrackUnits tracking & word-spacing
        const minReachableW =
          naturalW -
          charCount * maxFlex -
          Math.max(0, wCount - 1) * spaceW * (maxTrackUnits / 100);

        if (minReachableW > innerWidthPx) break;

        const isLast = j === n;
        let cost = 0;

        if (isLast) {
          // Strict widow rule: never leave 1 word on the last line
          if (wCount === 1) {
            cost += 1_000_000;
          } else if (naturalW < innerWidthPx * 0.32) {
            // Discourage tiny stub last line
            cost += Math.pow((innerWidthPx * 0.45 - naturalW) / innerWidthPx, 2) * 320;
          }
        } else {
          // Penalize deviation from target calm right edge
          const diff = targetRight - naturalW;
          cost += Math.pow(diff / innerWidthPx, 2) * 480;

          // Extra penalty if line needed heavy compression to fit
          if (naturalW > innerWidthPx) {
            const overflow = (naturalW - innerWidthPx) / innerWidthPx;
            cost += overflow * overflow * 1200;
          }

          // Penalize dangling short article/preposition at end of line
          const lastWord = words[j - 1].toLowerCase().replace(/[^a-z]/g, "");
          if (HANGING_WORDS.has(lastWord)) {
            cost += 28;
          }
        }

        if (dp[i] + cost < dp[j]) {
          dp[j] = dp[i] + cost;
          prev[j] = i;
        }
      }
    }

    const rev: [number, number][] = [];
    let cur = n;
    while (cur > 0) {
      const p = prev[cur];
      rev.push([p, cur]);
      cur = p;
    }
    lineRanges = rev.reverse();
  }

  // Compute micro-tracking & word-spacing per line (strictly bounded by ±maxTrackUnits)
  const rawWidths = lineRanges.map(([s, e]) => measureRange(s, e));
  const bodyWidths =
    rawWidths.length > 1 ? rawWidths.slice(0, -1) : rawWidths;
  const meanBodyW =
    bodyWidths.reduce((a, b) => a + b, 0) / Math.max(1, bodyWidths.length);
  const calmTarget = Math.min(innerWidthPx * 0.96, Math.max(meanBodyW, innerWidthPx * 0.87));

  let maxUsedTrack = 0;
  let prevTrack = 0;

  const solvedLines: SolvedLine[] = lineRanges.map(([s, e], idx) => {
    const lineWords = words.slice(s, e);
    const text = lineWords.join(" ");
    const naturalW = rawWidths[idx];
    const isLast = idx === lineRanges.length - 1;

    if (mode === "default" || maxTrackUnits === 0) {
      return {
        text,
        words: lineWords,
        widthPx: naturalW,
        trackUnits: 0,
        wordSpacePct: 0,
      };
    }

    const chars = Math.max(1, text.length - 1);
    const spaces = Math.max(0, lineWords.length - 1);
    // Width change per +1 unit (1/1000 em tracking + 1% word space simultaneously)
    const pxPerUnit = chars * (fontSizePx / 1000) + spaces * (spaceW / 100);

    let desiredDelta = 0;
    if (naturalW > innerWidthPx) {
      // Must fit inside column
      desiredDelta = innerWidthPx - 1 - naturalW;
    } else if (!isLast) {
      // Pull body lines softly toward calmTarget (never forced to exact rectangle)
      desiredDelta = (calmTarget - naturalW) * 0.62;
    }

    let units =
      pxPerUnit > 0 ? Math.round(desiredDelta / pxPerUnit) : 0;
    units = clamp(units, -maxTrackUnits, maxTrackUnits);

    // Avoid jarring tight-next-to-loose jumps (>14 units between adjacent lines)
    if (idx > 0 && Math.abs(units - prevTrack) > 14 && naturalW <= innerWidthPx) {
      units = prevTrack + Math.sign(units - prevTrack) * 14;
      units = clamp(units, -maxTrackUnits, maxTrackUnits);
    }

    prevTrack = units;
    maxUsedTrack = Math.max(maxUsedTrack, Math.abs(units));

    return {
      text,
      words: lineWords,
      widthPx: naturalW + units * pxPerUnit,
      trackUnits: units,
      wordSpacePct: units,
    };
  });

  // Measure spread across body lines (excluding last line, per typesetting standard)
  const finalBodyW =
    solvedLines.length > 1
      ? solvedLines.slice(0, -1).map((l) => l.widthPx)
      : solvedLines.map((l) => l.widthPx);
  const maxW = Math.max(...finalBodyW, 1);
  const minW = Math.min(...finalBodyW, maxW);
  const spreadPct = Math.round(((maxW - minW) / innerWidthPx) * 100);

  // Detect any interior dent (a line significantly shorter than both neighbors)
  let dentIndex = -1;
  for (let i = 1; i < solvedLines.length - 1; i += 1) {
    const curW = solvedLines[i].widthPx;
    if (
      curW < solvedLines[i - 1].widthPx - 24 &&
      curW < solvedLines[i + 1].widthPx - 24
    ) {
      dentIndex = i;
      break;
    }
  }

  const lastLine = solvedLines[solvedLines.length - 1];
  const hasWidow = Boolean(lastLine && lastLine.words.length === 1);

  return {
    lines: solvedLines,
    spreadPct,
    hasWidow,
    maxUsedTrack,
    dentIndex,
  };
}

/** Builds a continuous right-edge rag contour turning cleanly inside inter-line alleys. */
function buildRagContourPath(boxes: MeasuredLineBox[], pad = 7): string {
  if (boxes.length === 0) return "";
  if (boxes.length === 1) {
    const r = boxes[0];
    const x = r.right + pad;
    return `M ${x.toFixed(1)} ${(r.top + 2).toFixed(1)} L ${x.toFixed(1)} ${(r.top + r.height - 2).toFixed(1)}`;
  }

  const pts = boxes.map((r) => ({
    x: r.right + pad,
    top: r.top,
    bot: r.top + r.height,
  }));

  let d = `M ${pts[0].x.toFixed(1)} ${(pts[0].top + 2).toFixed(1)}`;

  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const seamY = (a.bot + b.top) / 2;
    const dx = b.x - a.x;
    const absDx = Math.abs(dx);
    const halfLine = Math.min(a.bot - a.top, b.bot - b.top) * 0.34;
    const r = Math.min(5.5, halfLine, absDx / 2);

    if (absDx < 2) {
      d += ` L ${b.x.toFixed(1)} ${seamY.toFixed(1)}`;
      continue;
    }

    const dir = dx > 0 ? 1 : -1;
    d += ` L ${a.x.toFixed(1)} ${(seamY - r).toFixed(1)}`;
    d += ` Q ${a.x.toFixed(1)} ${seamY.toFixed(1)} ${(a.x + dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` L ${(b.x - dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` Q ${b.x.toFixed(1)} ${seamY.toFixed(1)} ${b.x.toFixed(1)} ${(seamY + r).toFixed(1)}`;
  }

  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${(last.bot - 2).toFixed(1)}`;
  return d;
}

export default function OpticalRagExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [mode, setMode] = useState<RagMode>("optical");
  const [showGuides, setShowGuides] = useState(true);
  const [colWidth, setColWidth] = useState(DEFAULT_COL);
  const [maxTrack, setMaxTrack] = useState(18);
  const [dragging, setDragging] = useState(false);
  const [fontTick, setFontTick] = useState(0);

  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(DEFAULT_COL);

  const [solution, setSolution] = useState<RagSolution>({
    lines: [],
    spreadPct: 5,
    hasWidow: false,
    maxUsedTrack: 12,
    dentIndex: -1,
  });
  const [boxes, setBoxes] = useState<MeasuredLineBox[]>([]);

  // Trigger re-solve once Inter Variable finishes loading
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) setFontTick((t) => t + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  // Solve optimal line breaks + micro-tracking whenever width, mode, or limit changes
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const style = window.getComputedStyle(el);
    const fontSize = parseFloat(style.fontSize) || 14.5;
    const fontCss = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;

    setSolution(
      solveParagraphRag(
        PARAGRAPH_WORDS,
        colWidth,
        fontCss,
        fontSize,
        mode,
        maxTrack
      )
    );
  }, [colWidth, mode, maxTrack, fontTick]);

  // Measure exact rendered right edge of each solved line for the SVG rag contour
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || solution.lines.length === 0) {
      setBoxes([]);
      return;
    }
    const cRect = container.getBoundingClientRect();
    const nextBoxes: MeasuredLineBox[] = [];
    solution.lines.forEach((line, idx) => {
      const span = lineRefs.current[idx];
      if (!span) return;
      const r = span.getBoundingClientRect();
      nextBoxes.push({
        top: r.top - cRect.top,
        right: r.right - cRect.left,
        height: r.height,
        words: line.words.length,
      });
    });
    setBoxes(nextBoxes);
  }, [solution]);

  const isBadRag = solution.hasWidow || solution.spreadPct > 9;
  const widthPct = `${((colWidth - MIN_COL) / (MAX_COL - MIN_COL)) * 100}%`;
  const trackPct = `${(maxTrack / 20) * 100}%`;

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = colWidth;
    document.body.style.userSelect = "none";
    setDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    // Left-anchored column inside fixed sheet: 1:1 pixel tracking
    const delta = e.clientX - dragStartXRef.current;
    setColWidth(
      clamp(Math.round(dragStartWidthRef.current + delta), MIN_COL, MAX_COL)
    );
  }

  function handlePointerUp(e: PointerEvent<HTMLButtonElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    document.body.style.userSelect = "";
    setDragging(false);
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

  return (
    <div className="craft-bezel w-[460px] max-w-full shrink-0 select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top specimen stage — fixed height so outer card never shifts */}
        <div className="flex flex-col bg-[var(--color-bg-subtle)] px-6 pb-6 pt-5">
          {/* Minimal live rag telemetry */}
          <div className="mb-4 flex w-full items-center justify-between font-mono text-[0.6875rem] leading-none tabular-nums">
            <span className="text-[var(--color-text-muted)]">
              Spread{" "}
              <span
                className={
                  isBadRag
                    ? "text-[var(--color-status-danger-fg)]"
                    : "text-[var(--color-text-primary)]"
                }
              >
                {solution.spreadPct}%
              </span>
              <span aria-hidden="true" className="mx-1.5 opacity-40">
                ·
              </span>
              Track{" "}
              <span className="text-[var(--color-text-primary)]">
                {mode === "optical" ? `±${solution.maxUsedTrack}` : "0"}
              </span>
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
                isBadRag
                  ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]"
                  : "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]"
              }`}
            >
              {solution.hasWidow
                ? "Widow"
                : solution.spreadPct > 9
                  ? "Uneven rag"
                  : "Calm rag"}
            </span>
          </div>

          {/* Fixed-size editorial sheet — only the internal column measure moves */}
          <div className="relative h-[182px] w-full overflow-hidden rounded-[12px] bg-[var(--color-bg-surface)] px-5 py-4 shadow-[var(--ring-inner)]">
            {/* Subtle column boundary rail + 1:1 drag handle */}
            <div
              style={{
                left: `${colWidth + 20}px`,
                transition: dragging
                  ? "none"
                  : `left ${180 * timeScale}ms var(--ease-out)`,
              }}
              className="pointer-events-none absolute inset-y-3 z-20"
            >
              {showGuides && (
                <span
                  aria-hidden="true"
                  className="block h-full w-px border-e border-dashed border-[var(--color-border-control)]/70"
                />
              )}
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label={`Drag column edge to resize measure, currently ${colWidth} pixels`}
                title="Drag to resize column measure"
                className="group/edge pointer-events-auto absolute -start-2 top-1/2 flex h-14 w-4 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full focus-visible:outline-2"
              >
                <span
                  className={`w-[3.5px] rounded-full transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
                    dragging
                      ? "h-10 bg-[var(--color-guide-line)]"
                      : "h-7 bg-[var(--color-border-control)] group-hover/edge:h-9 group-hover/edge:bg-[var(--color-text-primary)]"
                  }`}
                />
              </button>
            </div>

            <div
              ref={containerRef}
              style={{ width: `${colWidth}px` }}
              className="relative text-[0.90625rem] font-normal leading-[1.56] tracking-[-0.008em] text-[var(--color-text-primary)]"
            >
                {/* Live continuous right-edge SVG rag contour */}
                {showGuides && boxes.length > 0 && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
                  >
                    <path
                      d={buildRagContourPath(boxes, 7)}
                      fill="none"
                      stroke={
                        isBadRag
                          ? "var(--color-status-danger-dot)"
                          : "var(--color-guide-line)"
                      }
                      strokeOpacity={isBadRag ? 0.85 : 0.58}
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {solution.hasWidow && (() => {
                      const last = boxes[boxes.length - 1];
                      if (!last) return null;
                      return (
                        <text
                          x={last.right + 14}
                          y={last.top + last.height / 2 + 3}
                          fill="var(--color-status-danger-fg)"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                        >
                          ← widow
                        </text>
                      );
                    })()}
                    {!solution.hasWidow &&
                      solution.dentIndex > 0 &&
                      boxes[solution.dentIndex] && (
                        <text
                          x={boxes[solution.dentIndex].right + 14}
                          y={
                            boxes[solution.dentIndex].top +
                            boxes[solution.dentIndex].height / 2 +
                            3
                          }
                          fill="var(--color-status-danger-fg)"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                        >
                          ← dent
                        </text>
                      )}
                  </svg>
                )}

                {/* Rendered typeset lines — words never change, only micro-spacing & breaks */}
                <p className="relative z-10 m-0">
                  {solution.lines.length > 0 ? (
                    solution.lines.map((line, idx) => (
                      <span
                        key={idx}
                        ref={(el) => {
                          lineRefs.current[idx] = el;
                        }}
                        style={{
                          letterSpacing:
                            line.trackUnits !== 0
                              ? `${(line.trackUnits / 1000).toFixed(4)}em`
                              : undefined,
                          wordSpacing:
                            line.wordSpacePct !== 0
                              ? `${((line.wordSpacePct / 100) * 0.25).toFixed(4)}em`
                              : undefined,
                          transition: dragging
                            ? "none"
                            : `letter-spacing ${180 * timeScale}ms var(--ease-out), word-spacing ${180 * timeScale}ms var(--ease-out)`,
                        }}
                        className="block w-fit whitespace-nowrap"
                      >
                        {line.text}
                      </span>
                    ))
                  ) : (
                    <span>{PARAGRAPH_WORDS.join(" ")}</span>
                  )}
                </p>
              </div>
          </div>
        </div>

        {/* Bottom anchored control strip — exact cadence of 001–003 */}
        <div className="space-y-3.5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div
              className="relative inline-flex h-[32px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
              role="tablist"
              aria-label="Typesetting rag mode"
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
                        layoutId={`rag-mode-pill-${uid}`}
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
                <span className="text-[var(--color-text-muted)]">Column</span>
                <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                  {colWidth}px
                </span>
              </div>
              <input
                type="range"
                min={MIN_COL}
                max={MAX_COL}
                step={2}
                value={colWidth}
                onChange={(e) => setColWidth(Number(e.target.value))}
                style={{ "--slider-pct": widthPct } as CSSProperties}
                className="craft-slider w-full"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex items-center justify-between text-[0.75rem] leading-none">
                <span className="text-[var(--color-text-muted)]">Tracking</span>
                <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                  ±{maxTrack}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={2}
                value={maxTrack}
                onChange={(e) => setMaxTrack(Number(e.target.value))}
                style={{ "--slider-pct": trackPct } as CSSProperties}
                className="craft-slider w-full"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

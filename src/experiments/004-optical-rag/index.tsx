"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { motion } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";

type RagMode = "default" | "optical";

const MODES: { id: RagMode; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "optical", label: "Optical" },
];

const MIN_COL = 240;
const MAX_COL = 340;
const DEFAULT_COL = 286;

const PARAGRAPH_WORDS = [
  "Take",
  "a",
  "closer",
  "look",
  "at",
  "the",
  "right",
  "edge",
  "of",
  "this",
  "paragraph.",
  "Notice",
  "how",
  "some",
  "lines",
  "stretch",
  "all",
  "the",
  "way",
  "across,",
  "while",
  "others",
  "fall",
  "awkwardly",
  "short.",
  "A",
  "good",
  "rag",
  "follows",
  "a",
  "calm,",
  "steady",
  "rhythm",
  "without",
  "leaving",
  "a",
  "widow.",
];

const HANGING_WORDS = new Set(["a", "an", "the", "of", "in", "to", "or", "at"]);

interface SolvedLine {
  text: string;
  words: string[];
  widthPx: number;
  trackUnits: number;
  wordSpacePct: number;
}

interface RagSolution {
  lines: SolvedLine[];
  spreadPct: number;
  hasWidow: boolean;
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

function solveParagraphRag(
  words: string[],
  maxWidthPx: number,
  hostEl: HTMLElement,
  mode: RagMode,
  maxTrackUnits: number
): RagSolution {
  const style = window.getComputedStyle(hostEl);
  const fontSizePx = parseFloat(style.fontSize) || 14.5;

  const probe = document.createElement("span");
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  probe.style.whiteSpace = "pre";
  probe.style.pointerEvents = "none";
  probe.style.top = "0";
  probe.style.left = "0";
  hostEl.appendChild(probe);

  const measureText = (text: string) => {
    probe.textContent = text;
    return probe.getBoundingClientRect().width;
  };

  const budgetPx = Math.max(150, maxWidthPx);
  const spaceW = measureText("a b") - measureText("a") - measureText("b");

  const rangeCache = new Map<string, number>();
  const measureRange = (start: number, end: number) => {
    const key = `${start}:${end}`;
    const hit = rangeCache.get(key);
    if (hit !== undefined) return hit;
    const w = measureText(words.slice(start, end).join(" "));
    rangeCache.set(key, w);
    return w;
  };

  let lineRanges: [number, number][] = [];

  if (mode === "default") {
    let start = 0;
    while (start < words.length) {
      let end = start + 1;
      while (end < words.length && measureRange(start, end + 1) <= budgetPx) {
        end += 1;
      }
      lineRanges.push([start, end]);
      start = end;
    }
  } else {
    const n = words.length;
    const maxFlex = (maxTrackUnits / 1000) * fontSizePx;
    const targetRight = budgetPx * 0.92;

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
        const minReachableW =
          naturalW -
          charCount * maxFlex -
          Math.max(0, wCount - 1) * spaceW * (maxTrackUnits / 100);

        if (minReachableW > budgetPx - 1) break;

        const isLast = j === n;
        let cost = 0;

        if (isLast) {
          if (wCount === 1) {
            cost += 1_000_000;
          } else if (naturalW < budgetPx * 0.36) {
            cost +=
              Math.pow((budgetPx * 0.48 - naturalW) / budgetPx, 2) * 320;
          }
        } else {
          const diff = targetRight - naturalW;
          cost += Math.pow(diff / budgetPx, 2) * 560;

          if (naturalW > budgetPx) {
            const overflow = (naturalW - budgetPx) / budgetPx;
            cost += overflow * overflow * 1500;
          }

          const lastWord = words[j - 1].toLowerCase().replace(/[^a-z]/g, "");
          if (HANGING_WORDS.has(lastWord)) {
            cost += 34;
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

  const rawWidths = lineRanges.map(([s, e]) => measureRange(s, e));
  const bodyWidths = rawWidths.length > 1 ? rawWidths.slice(0, -1) : rawWidths;
  const meanBodyW =
    bodyWidths.reduce((a, b) => a + b, 0) / Math.max(1, bodyWidths.length);
  const calmTarget = Math.min(
    budgetPx - 2,
    Math.max(meanBodyW, budgetPx * 0.91)
  );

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
    const pxPerUnit = chars * (fontSizePx / 1000) + spaces * (spaceW / 100);

    let desiredDelta = 0;
    if (naturalW > budgetPx - 1) {
      desiredDelta = budgetPx - 2 - naturalW;
    } else if (!isLast) {
      desiredDelta = (calmTarget - naturalW) * 0.84;
    }

    let units = pxPerUnit > 0 ? Math.round(desiredDelta / pxPerUnit) : 0;
    units = clamp(units, -maxTrackUnits, maxTrackUnits);

    while (naturalW + units * pxPerUnit > budgetPx - 1 && units > -maxTrackUnits) {
      units -= 1;
    }

    if (
      idx > 0 &&
      Math.abs(units - prevTrack) > 14 &&
      naturalW + (prevTrack + Math.sign(units - prevTrack) * 14) * pxPerUnit <=
        budgetPx - 1
    ) {
      units = clamp(
        prevTrack + Math.sign(units - prevTrack) * 14,
        -maxTrackUnits,
        maxTrackUnits
      );
    }

    prevTrack = units;

    return {
      text,
      words: lineWords,
      widthPx: naturalW + units * pxPerUnit,
      trackUnits: units,
      wordSpacePct: units,
    };
  });

  hostEl.removeChild(probe);

  const finalBodyW =
    solvedLines.length > 1
      ? solvedLines.slice(0, -1).map((l) => l.widthPx)
      : solvedLines.map((l) => l.widthPx);
  const maxW = Math.max(...finalBodyW, 1);
  const minW = Math.min(...finalBodyW, maxW);
  const spreadPct = Math.round(((maxW - minW) / budgetPx) * 100);

  let dentIndex = -1;
  let biggestDent = 0;
  for (let i = 1; i < solvedLines.length - 1; i += 1) {
    const curW = solvedLines[i].widthPx;
    const dip = Math.min(solvedLines[i - 1].widthPx, solvedLines[i + 1].widthPx) - curW;
    if (dip > 16 && dip > biggestDent) {
      biggestDent = dip;
      dentIndex = i;
    }
  }

  const lastLine = solvedLines[solvedLines.length - 1];
  const hasWidow = Boolean(lastLine && lastLine.words.length === 1);

  return {
    lines: solvedLines,
    spreadPct,
    hasWidow,
    dentIndex,
  };
}

/**
 * Editorial rag contour tracing body lines (excluding short widow) with guaranteed
 * clearance (`pad = 10px`)—every point beside a line stays strictly outside its glyphs.
 */
function buildEditorialRagPath(boxes: MeasuredLineBox[], pad = 10): string {
  if (boxes.length < 2) return "";

  const last = boxes[boxes.length - 1];
  const prev = boxes[boxes.length - 2];
  const traceBoxes =
    last.words === 1 || last.right < prev.right * 0.72
      ? boxes.slice(0, -1)
      : boxes;

  if (traceBoxes.length === 0) return "";

  const pts = traceBoxes.map((r) => ({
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

    if (absDx < 2) {
      d += ` L ${b.x.toFixed(1)} ${seamY.toFixed(1)}`;
      continue;
    }

    // Keep the vertical segment strictly at a.x all the way to (seamY - r) so it never cuts across letters
    const r = Math.min(5, (a.bot - a.top) * 0.25, absDx * 0.45);
    const dir = dx > 0 ? 1 : -1;
    d += ` L ${a.x.toFixed(1)} ${(seamY - r).toFixed(1)}`;
    d += ` Q ${a.x.toFixed(1)} ${seamY.toFixed(1)} ${(a.x + dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` L ${(b.x - dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` Q ${b.x.toFixed(1)} ${seamY.toFixed(1)} ${b.x.toFixed(1)} ${(seamY + r).toFixed(1)}`;
  }

  const end = pts[pts.length - 1];
  d += ` L ${end.x.toFixed(1)} ${(end.bot - 2).toFixed(1)}`;
  return d;
}

export default function OpticalRagExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [mode, setMode] = useState<RagMode>("default");
  const [showGuides, setShowGuides] = useState(true);
  const [colWidth, setColWidth] = useState(DEFAULT_COL);
  const [maxTrack, setMaxTrack] = useState(18);
  const [fontTick, setFontTick] = useState(0);

  const [solution, setSolution] = useState<RagSolution>({
    lines: [],
    spreadPct: 14,
    hasWidow: true,
    dentIndex: -1,
  });
  const [boxes, setBoxes] = useState<MeasuredLineBox[]>([]);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) setFontTick((t) => t + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setSolution(
      solveParagraphRag(PARAGRAPH_WORDS, colWidth, el, mode, maxTrack)
    );
  }, [colWidth, mode, maxTrack, fontTick]);

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container || solution.lines.length === 0) {
        setBoxes([]);
        return;
      }
      const cRect = container.getBoundingClientRect();
      const range = document.createRange();
      const nextBoxes: MeasuredLineBox[] = [];
      solution.lines.forEach((line, idx) => {
        const span = lineRefs.current[idx];
        if (!span) return;
        const spanRect = span.getBoundingClientRect();
        let rightEdge = spanRect.right;
        if (span.firstChild) {
          range.selectNodeContents(span);
          const textRect = range.getBoundingClientRect();
          rightEdge = Math.max(spanRect.right, textRect.right);
        }
        nextBoxes.push({
          top: spanRect.top - cRect.top,
          right: rightEdge - cRect.left,
          height: spanRect.height,
          words: line.words.length,
        });
      });
      setBoxes(nextBoxes);
    };

    measure();
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [solution]);

  const isBadRag = solution.hasWidow || solution.spreadPct > 9;
  const widthPct = `${((colWidth - MIN_COL) / (MAX_COL - MIN_COL)) * 100}%`;
  const trackPct = `${(maxTrack / 20) * 100}%`;

  // Position of rightmost edge for "← Poor rag" annotation
  const maxBodyRight =
    boxes.length > 1
      ? Math.max(...boxes.slice(0, -1).map((b) => b.right))
      : colWidth;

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
        {/* Pure, clean fixed editorial specimen — no inner box, no dashed fence, no top chrome */}
        <div className="flex h-[228px] w-full items-center bg-[var(--color-bg-surface)] px-7 py-6">
          <div
            ref={containerRef}
            style={{
              width: `${colWidth}px`,
              fontFamily: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
            }}
            className="relative text-[0.9375rem] font-normal leading-[1.52] text-[var(--color-text-primary)]"
          >
            {/* Organic editorial rag contour & hand-note callouts */}
            {showGuides && boxes.length > 1 && (
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
              >
                <path
                  d={buildEditorialRagPath(boxes, 10)}
                  fill="none"
                  stroke={
                    isBadRag
                      ? "var(--color-status-danger-dot)"
                      : "var(--color-status-positive-dot)"
                  }
                  strokeOpacity={isBadRag ? 0.85 : 0.7}
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Editorial "← Widow" callout right beside single-word last line */}
                {solution.hasWidow && (() => {
                  const last = boxes[boxes.length - 1];
                  if (!last) return null;
                  return (
                    <text
                      x={last.right + 12}
                      y={last.top + last.height / 2 + 3.5}
                      fill="var(--color-status-danger-fg)"
                      fontSize="10"
                      fontFamily="var(--font-mono)"
                    >
                      ← widow
                    </text>
                  );
                })()}

                {/* Editorial "← poor rag" / "← calm rag" side margin note */}
                {boxes.length >= 3 && (
                  <text
                    x={maxBodyRight + 22}
                    y={
                      boxes[Math.floor((boxes.length - 1) / 2)].top +
                      boxes[Math.floor((boxes.length - 1) / 2)].height / 2 +
                      3
                    }
                    fill={
                      isBadRag
                        ? "var(--color-status-danger-fg)"
                        : "var(--color-status-positive-fg)"
                    }
                    fontSize="10"
                    fontFamily="var(--font-mono)"
                  >
                    {isBadRag ? "← poor rag" : "← calm rag"}
                  </text>
                )}
              </svg>
            )}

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

        {/* Bottom anchored control strip */}
        <div className="space-y-3.5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-4 py-3.5">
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

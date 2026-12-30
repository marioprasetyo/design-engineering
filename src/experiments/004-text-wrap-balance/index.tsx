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

type WrapMode = "default" | "balanced";

const MODES: { id: WrapMode; label: string }[] = [
  { id: "default", label: "Default" },
  { id: "balanced", label: "Balance" },
];

const MIN_WIDTH = 244;
const MAX_WIDTH = 396;
const HEADING_TEXT =
  "Interfaces feel calmer when headlines break evenly across lines";
const BODY_TEXT =
  "Apply balance on headings and pretty on paragraphs to eliminate awkward single-word orphans at the end of every text block.";

interface LineRect {
  top: number;
  left: number;
  right: number;
  width: number;
  height: number;
  words: number;
}

interface LineMetrics {
  lineCount: number;
  lastLineWords: number;
  balancePct: number;
  lineRects: LineRect[];
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

/** Builds a continuous right-edge rag contour that turns strictly inside inter-line alleys (never crossing letters). */
function buildRagContourPath(rects: LineRect[], pad = 7): string {
  if (rects.length === 0) return "";
  if (rects.length === 1) {
    const r = rects[0];
    const x = r.right + pad;
    return `M ${x.toFixed(1)} ${(r.top + 2).toFixed(1)} L ${x.toFixed(1)} ${(r.top + r.height - 2).toFixed(1)}`;
  }

  const pts = rects.map((r) => ({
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
    const r = Math.min(6, halfLine, absDx / 2);

    if (absDx < 2) {
      d += ` L ${b.x.toFixed(1)} ${seamY.toFixed(1)}`;
      continue;
    }

    const dir = dx > 0 ? 1 : -1;
    // Vertical down line i -> rounded corner into inter-line alley -> horizontal shelf -> rounded corner down line i+1
    d += ` L ${a.x.toFixed(1)} ${(seamY - r).toFixed(1)}`;
    d += ` Q ${a.x.toFixed(1)} ${seamY.toFixed(1)} ${(a.x + dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` L ${(b.x - dir * r).toFixed(1)} ${seamY.toFixed(1)}`;
    d += ` Q ${b.x.toFixed(1)} ${seamY.toFixed(1)} ${b.x.toFixed(1)} ${(seamY + r).toFixed(1)}`;
  }

  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${(last.bot - 2).toFixed(1)}`;
  return d;
}

function measureTextLines(el: HTMLElement | null): LineMetrics {
  if (!el || !el.firstChild || el.firstChild.nodeType !== Node.TEXT_NODE) {
    return { lineCount: 0, lastLineWords: 0, balancePct: 100, lineRects: [] };
  }

  const textNode = el.firstChild as Text;
  const text = textNode.textContent ?? "";
  const elRect = el.getBoundingClientRect();
  if (elRect.width <= 0 || text.length === 0) {
    return { lineCount: 0, lastLineWords: 0, balancePct: 100, lineRects: [] };
  }

  // Group word bounding rects by vertical line bucket
  const range = document.createRange();
  const wordRegex = /\S+/g;
  const lines: {
    top: number;
    left: number;
    right: number;
    height: number;
    words: number;
  }[] = [];

  let match: RegExpExecArray | null;
  while ((match = wordRegex.exec(text)) !== null) {
    range.setStart(textNode, match.index);
    range.setEnd(textNode, match.index + match[0].length);
    const rect = range.getBoundingClientRect();
    if (rect.width === 0) continue;

    const top = rect.top - elRect.top;
    const left = rect.left - elRect.left;
    const right = rect.right - elRect.left;
    const existing = lines.find((l) => Math.abs(l.top - top) < 6);

    if (existing) {
      existing.left = Math.min(existing.left, left);
      existing.right = Math.max(existing.right, right);
      existing.height = Math.max(existing.height, rect.height);
      existing.words += 1;
    } else {
      lines.push({
        top,
        left,
        right,
        height: rect.height,
        words: 1,
      });
    }
  }

  if (lines.length === 0) {
    return { lineCount: 0, lastLineWords: 0, balancePct: 100, lineRects: [] };
  }

  const widths = lines.map((l) => l.right - l.left);
  const maxW = Math.max(...widths);
  const minW = Math.min(...widths);
  const balancePct = maxW > 0 ? Math.round((minW / maxW) * 100) : 100;
  const lastLine = lines[lines.length - 1];

  return {
    lineCount: lines.length,
    lastLineWords: lastLine.words,
    balancePct,
    lineRects: lines.map((l) => ({
      top: l.top,
      left: l.left,
      right: l.right,
      width: l.right - l.left,
      height: l.height,
      words: l.words,
    })),
  };
}

export default function TextWrapBalanceExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);

  const [mode, setMode] = useState<WrapMode>("balanced");
  const [showGuides, setShowGuides] = useState(true);
  const [cardWidth, setCardWidth] = useState(332);
  const [dragging, setDragging] = useState(false);

  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(332);

  const [headingMetrics, setHeadingMetrics] = useState<LineMetrics>({
    lineCount: 3,
    lastLineWords: 3,
    balancePct: 86,
    lineRects: [],
  });
  const [bodyMetrics, setBodyMetrics] = useState<LineMetrics>({
    lineCount: 3,
    lastLineWords: 4,
    balancePct: 82,
    lineRects: [],
  });

  useLayoutEffect(() => {
    const sync = () => {
      setHeadingMetrics(measureTextLines(headingRef.current));
      setBodyMetrics(measureTextLines(bodyRef.current));
    };
    sync();
    const raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [mode, cardWidth]);

  // Re-measure once web fonts finish loading
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (!active) return;
      setHeadingMetrics(measureTextLines(headingRef.current));
      setBodyMetrics(measureTextLines(bodyRef.current));
    });
    return () => {
      active = false;
    };
  }, []);

  const hasOrphan =
    headingMetrics.lastLineWords === 1 || bodyMetrics.lastLineWords === 1;
  const widthPct = `${((cardWidth - MIN_WIDTH) / (MAX_WIDTH - MIN_WIDTH)) * 100}%`;

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = cardWidth;
    document.body.style.userSelect = "none";
    setDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    // Card is centered so 1px right-edge drag expands total width by 2px
    const delta = (e.clientX - dragStartXRef.current) * 2;
    setCardWidth(
      clamp(Math.round(dragStartWidthRef.current + delta), MIN_WIDTH, MAX_WIDTH)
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
    <div className="craft-bezel w-full max-w-[460px] select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top specimen stage */}
        <div className="flex flex-col items-center bg-[var(--color-bg-subtle)] px-6 pb-6 pt-5">
          {/* Minimal live telemetry row */}
          <div className="mb-5 flex w-full items-center justify-between font-mono text-[0.6875rem] leading-none tabular-nums">
            <span className="text-[var(--color-text-muted)]">
              Width{" "}
              <span className="text-[var(--color-text-primary)]">
                {cardWidth}px
              </span>
              <span aria-hidden="true" className="mx-1.5 opacity-40">
                ·
              </span>
              Evenness{" "}
              <span className="text-[var(--color-text-primary)]">
                {headingMetrics.balancePct}%
              </span>
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
                hasOrphan
                  ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]"
                  : "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]"
              }`}
            >
              {hasOrphan ? "Orphan word" : "Balanced"}
            </span>
          </div>

          {/* Resizable editorial typography card */}
          <div className="relative flex w-full justify-center py-1">
            <div
              style={{
                width: `${cardWidth}px`,
                transition: dragging
                  ? "none"
                  : `width ${200 * timeScale}ms var(--ease-out)`,
              }}
              className="relative rounded-[12px] bg-[var(--color-bg-surface)] px-5 py-4 shadow-[var(--ring-inner)]"
            >
              {/* Heading with live Good-Rag-style continuous right-edge contour */}
              <div className="relative">
                {showGuides && headingMetrics.lineRects.length > 0 && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
                  >
                    <path
                      d={buildRagContourPath(headingMetrics.lineRects, 7)}
                      fill="none"
                      stroke={
                        headingMetrics.lastLineWords === 1
                          ? "var(--color-status-danger-dot)"
                          : "var(--color-guide-line)"
                      }
                      strokeOpacity={headingMetrics.lastLineWords === 1 ? 0.85 : 0.6}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {headingMetrics.lastLineWords === 1 && (() => {
                      const last =
                        headingMetrics.lineRects[
                          headingMetrics.lineRects.length - 1
                        ];
                      return (
                        <text
                          x={last.right + 14}
                          y={last.top + last.height / 2 + 3.5}
                          fill="var(--color-status-danger-fg)"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                        >
                          ← orphan
                        </text>
                      );
                    })()}
                  </svg>
                )}

                <h3
                  ref={headingRef}
                  style={{
                    textWrap: mode === "balanced" ? "balance" : "wrap",
                  }}
                  className="relative z-10 text-[1.125rem] font-medium leading-[1.3] tracking-[-0.02em] text-[var(--color-text-primary)]"
                >
                  {HEADING_TEXT}
                </h3>
              </div>

              {/* Body paragraph with live right-edge rag contour */}
              <div className="relative mt-2.5">
                {showGuides && bodyMetrics.lineRects.length > 0 && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
                  >
                    <path
                      d={buildRagContourPath(bodyMetrics.lineRects, 6)}
                      fill="none"
                      stroke={
                        bodyMetrics.lastLineWords === 1
                          ? "var(--color-status-danger-dot)"
                          : "var(--color-guide-line)"
                      }
                      strokeOpacity={bodyMetrics.lastLineWords === 1 ? 0.85 : 0.48}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {bodyMetrics.lastLineWords === 1 && (() => {
                      const last =
                        bodyMetrics.lineRects[bodyMetrics.lineRects.length - 1];
                      return (
                        <text
                          x={last.right + 13}
                          y={last.top + last.height / 2 + 3}
                          fill="var(--color-status-danger-fg)"
                          fontSize="10"
                          fontFamily="var(--font-mono)"
                        >
                          ← orphan
                        </text>
                      );
                    })()}
                  </svg>
                )}

                <p
                  ref={bodyRef}
                  style={{
                    textWrap: mode === "balanced" ? "pretty" : "wrap",
                  }}
                  className="relative z-10 text-[0.8125rem] leading-[1.55] text-[var(--color-text-secondary)]"
                >
                  {BODY_TEXT}
                </p>
              </div>

              {/* Right-edge tactile resize handle */}
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label={`Drag edge to resize width, currently ${cardWidth} pixels`}
                title="Drag edge to resize"
                className="group/edge absolute -end-4 top-1/2 flex h-14 w-4 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full focus-visible:outline-2"
              >
                <span
                  className={`w-[4px] rounded-full transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
                    dragging
                      ? "h-10 bg-[var(--color-guide-line)]"
                      : "h-7 bg-[var(--color-border-control)] group-hover/edge:h-9 group-hover/edge:bg-[var(--color-text-primary)]"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom anchored control strip — exact cadence of 001–003 */}
        <div className="space-y-3.5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div
              className="relative inline-flex h-[32px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
              role="tablist"
              aria-label="Text wrap mode"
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
                        layoutId={`wrap-mode-pill-${uid}`}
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
                Container width
              </span>
              <span className="font-mono tabular-nums text-[var(--color-text-primary)]">
                {cardWidth}px
              </span>
            </div>
            <input
              type="range"
              min={MIN_WIDTH}
              max={MAX_WIDTH}
              step={2}
              value={cardWidth}
              onChange={(e) => setCardWidth(Number(e.target.value))}
              style={{ "--slider-pct": widthPct } as CSSProperties}
              className="craft-slider w-full"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

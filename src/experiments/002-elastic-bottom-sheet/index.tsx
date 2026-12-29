"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
  type PanInfo,
} from "motion/react";
import {
  Check,
  Copy,
  Download,
  Globe,
  Link2,
  Lock,
  Share,
  Terminal,
} from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type SheetDetent = "full" | "half" | "closed";
type AccessMode = "public" | "link" | "private";

const HALF_Y = 132;
const CLOSED_Y = 310;

const DETENTS: { id: SheetDetent; label: string; y: number }[] = [
  { id: "full", label: "Full", y: 0 },
  { id: "half", label: "Peek", y: HALF_Y },
  { id: "closed", label: "Closed", y: CLOSED_Y },
];

const ACCESS_OPTIONS: {
  id: AccessMode;
  label: string;
  icon: typeof Globe;
}[] = [
  { id: "public", label: "Public", icon: Globe },
  { id: "link", label: "Link", icon: Link2 },
  { id: "private", label: "Private", icon: Lock },
];

export default function ElasticBottomSheetExperiment() {
  const { timeScale } = useStudioTimeScale();
  const uid = useId();

  const y = useMotionValue(0);
  const animRef = useRef<AnimationPlaybackControls | null>(null);

  const [detent, setDetent] = useState<SheetDetent>("full");
  const [dragging, setDragging] = useState(false);
  const [access, setAccess] = useState<AccessMode>("public");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Single source of truth: every depth layer derives directly from `y`
  const bgScale = useTransform(y, [0, CLOSED_Y], [0.935, 1]);
  const bgOffsetY = useTransform(y, [0, CLOSED_Y], [6, 0]);
  const bgRadius = useTransform(y, [0, CLOSED_Y], [13, 0]);
  const scrimOpacity = useTransform(y, [0, CLOSED_Y], [0.34, 0]);
  const handleWidth = useTransform(y, [-60, 0, CLOSED_Y], [46, 36, 30]);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  function snapTo(
    target: SheetDetent,
    velocity = 0,
    fromGesture = false
  ) {
    animRef.current?.stop();
    setDetent(target);
    const targetY =
      target === "full" ? 0 : target === "half" ? HALF_Y : CLOSED_Y;

    // Button triggers use zero bounce; drag releases carry pointer velocity with subtle settle
    const bounce = !fromGesture || target === "closed" ? 0 : 0.16;

    animRef.current = animate(y, targetY, {
      type: "spring",
      duration: (fromGesture ? 0.44 : 0.4) * timeScale,
      bounce,
      velocity,
    });
  }

  function handleDragStart() {
    animRef.current?.stop();
    setDragging(true);
  }

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    setDragging(false);
    const currentY = y.get();
    const velY = info.velocity.y;
    const projectedY = currentY + velY * 0.18;

    if (velY > 480 || currentY > 195 || projectedY > 235) {
      snapTo("closed", velY, true);
      return;
    }

    if (
      (velY > 180 && currentY > 36) ||
      (currentY > 74 && projectedY > 82 && velY > -260)
    ) {
      snapTo("half", velY, true);
      return;
    }

    snapTo("full", velY, true);
  }

  function triggerCopyFeedback(id: string) {
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
    }, 1400);
  }

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      {/* Tactile mobile viewport frame inside our signature 18/5/13 double bezel */}
      <div className="craft-bezel w-[336px]">
        <div className="craft-bezel-inner relative h-[412px] w-full overflow-hidden bg-[var(--color-bg-page)]">
          {/* Underlying app screen: scales & rounds in 1:1 lockstep with sheet y */}
          <motion.div
            style={{
              scale: bgScale,
              y: bgOffsetY,
              borderRadius: bgRadius,
            }}
            className="flex h-full w-full origin-top flex-col justify-between overflow-hidden bg-[var(--color-bg-surface)] p-4 shadow-[var(--ring-inner)]"
          >
            {/* Minimal app top bar */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                002 / draft
              </span>
              <button
                type="button"
                onClick={() => snapTo("full", 0, false)}
                className="craft-btn inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[0.75rem] font-medium"
              >
                <Share strokeWidth={1.75} aria-hidden="true" className="h-3 w-3" />
                Share
              </button>
            </div>

            {/* Real preview artwork card */}
            <div className="flex flex-col gap-3">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[11px] bg-[var(--color-bg-control)]">
                <img
                  src="/media/covers/cover-02.jpg"
                  alt="Terracotta architectural light study"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[11px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-[0.875rem] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--color-text-primary)]">
                    Studio Tape 01
                  </p>
                  <p className="text-[0.75rem] text-[var(--color-text-muted)]">
                    1920 × 1080 · 60fps
                  </p>
                </div>
                <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                  9.6s
                </span>
              </div>
            </div>

            {/* Bottom reopen CTA when sheet is dismissed */}
            <button
              type="button"
              onClick={() => snapTo("full", 0, false)}
              className="craft-btn-primary flex h-9 w-full items-center justify-center gap-1.5 rounded-[9px] text-[0.8125rem] font-medium"
            >
              <Share strokeWidth={1.75} aria-hidden="true" className="h-3.5 w-3.5" />
              Open share sheet
            </button>
          </motion.div>

          {/* Linked dimming scrim — always synced to drag progress */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: scrimOpacity }}
            onClick={() => {
              if (detent !== "closed") snapTo("closed", 0, false);
            }}
            className={`absolute inset-0 z-10 bg-black ${
              detent === "closed" ? "pointer-events-none" : "cursor-pointer"
            }`}
          />

          {/* Elastic bottom sheet: 1:1 pointer tracking + top rubber-band + seamless skirt */}
          <motion.section
            aria-label="Share options bottom sheet"
            drag="y"
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: CLOSED_Y }}
            dragElastic={{ top: 0.22, bottom: 0.08 }}
            dragMomentum={false}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            style={{ y, touchAction: "none" }}
            className={`absolute inset-x-0 bottom-0 z-20 flex h-[288px] flex-col rounded-t-[18px] bg-[var(--color-bg-surface)] px-4 pb-4 pt-2.5 shadow-[var(--ring-control-hover)] ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {/* Bottom over-drag skirt so elastic upward pull never exposes a gap */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-full h-36 bg-[var(--color-bg-surface)]"
            />

            {/* Tactile grab handle */}
            <div className="mb-3 flex justify-center py-0.5">
              <motion.span
                style={{ width: handleWidth }}
                className={`h-[4px] rounded-full transition-colors duration-150 ${
                  dragging
                    ? "bg-[var(--color-text-primary)]"
                    : "bg-[var(--color-border-control)]"
                }`}
              />
            </div>

            {/* Header */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-[0.875rem] font-medium leading-none tracking-[-0.015em] text-[var(--color-text-primary)]">
                Share study
              </h3>
              <span className="font-mono text-[0.6875rem] leading-none text-[var(--color-text-muted)]">
                Drag ↓
              </span>
            </div>

            {/* Visibility segmented control (stops pointer capture so taps never drag) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              role="radiogroup"
              aria-label="Share visibility"
              className="relative mb-3 grid grid-cols-3 rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
            >
              {ACCESS_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = access === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setAccess(opt.id)}
                    className={`relative z-10 flex h-7 items-center justify-center gap-1.5 rounded-[6px] text-[0.75rem] font-medium transition-colors duration-150 ${
                      active
                        ? "text-[var(--color-text-primary)]"
                        : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`sheet-access-${uid}`}
                        transition={{
                          type: "spring",
                          duration: 0.34 * timeScale,
                          bounce: 0,
                        }}
                        className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--color-bg-surface)] shadow-[var(--ring-control)]"
                      />
                    )}
                    <Icon strokeWidth={1.75} aria-hidden="true" className="h-3 w-3" />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Direct share link row */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="mb-2.5 flex items-center justify-between gap-2 rounded-[10px] bg-[var(--color-bg-subtle)] px-2.5 py-2 shadow-[var(--ring-outer)]"
            >
              <span className="truncate font-mono text-[0.75rem] text-[var(--color-text-secondary)]">
                marioprstyo.pro/lab/002
              </span>
              <button
                type="button"
                onClick={() => triggerCopyFeedback("link")}
                className="craft-btn inline-flex h-6 shrink-0 items-center gap-1 rounded-[6px] px-2 text-[0.6875rem] font-medium"
              >
                {copiedId === "link" ? (
                  <>
                    <Check strokeWidth={2} aria-hidden="true" className="h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy strokeWidth={1.75} aria-hidden="true" className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Action rows */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="flex flex-col gap-1"
            >
              <button
                type="button"
                onClick={() => triggerCopyFeedback("mp4")}
                className="flex h-9 w-full items-center justify-between rounded-[9px] px-2.5 text-[0.8125rem] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-bg-control)] active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5">
                  <Download
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
                  />
                  Export 1080p MP4
                </span>
                <span className="font-mono text-[0.6875rem] text-[var(--color-text-muted)]">
                  {copiedId === "mp4" ? "Saved" : "60fps"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => triggerCopyFeedback("skill")}
                className="flex h-9 w-full items-center justify-between rounded-[9px] px-2.5 text-[0.8125rem] text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-bg-control)] active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5">
                  <Terminal
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
                  />
                  Copy agent skill
                </span>
                <span className="font-mono text-[0.6875rem] text-[var(--color-text-muted)]">
                  {copiedId === "skill" ? "Copied" : "npx"}
                </span>
              </button>
            </div>
          </motion.section>
        </div>
      </div>

      {/* Quiet detent presets to compare drag release vs zero-bounce button snap */}
      <div
        role="tablist"
        aria-label="Sheet snap point"
        className="relative inline-flex h-[32px] items-center rounded-[9px] bg-[var(--color-bg-control)] p-[3px]"
      >
        {DETENTS.map((item) => {
          const active = detent === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => snapTo(item.id, 0, false)}
              className={`relative z-10 h-[26px] rounded-[6px] px-3 text-[0.75rem] font-medium leading-none transition-colors duration-150 ${
                active
                  ? "text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`sheet-detent-${uid}`}
                  transition={{
                    type: "spring",
                    duration: 0.34 * timeScale,
                    bounce: 0,
                  }}
                  className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--color-bg-surface)] shadow-[var(--ring-control)]"
                />
              )}
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

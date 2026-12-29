"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw, Trash2 } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

const HOLD_DURATION_MS = 1050;
const RELEASE_DURATION_MS = 260;

export default function HoldToDeleteExperiment() {
  const { timeScale } = useStudioTimeScale();

  const [deleted, setDeleted] = useState(false);
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);

  const progressRef = useRef(0);
  const holdingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTimeRef.current);
      lastTimeRef.current = now;
      const effectiveDt = dt / timeScale;

      if (holdingRef.current) {
        const next = Math.min(
          1,
          progressRef.current + effectiveDt / HOLD_DURATION_MS
        );
        progressRef.current = next;
        setProgress(next);

        if (next >= 1) {
          holdingRef.current = false;
          setHolding(false);
          setDeleted(true);
          stopLoop();
          return;
        }
      } else {
        const next = Math.max(
          0,
          progressRef.current - effectiveDt / RELEASE_DURATION_MS
        );
        progressRef.current = next;
        setProgress(next);

        if (next <= 0) {
          stopLoop();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop, timeScale]);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  function beginHold() {
    if (deleted) return;
    holdingRef.current = true;
    setHolding(true);
    startLoop();
  }

  function endHold() {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    startLoop();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      beginHold();
    }
  }

  function handleKeyUp(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      endHold();
    }
  }

  function handleUndo() {
    stopLoop();
    holdingRef.current = false;
    progressRef.current = 0;
    setHolding(false);
    setProgress(0);
    setDeleted(false);
  }

  const clipInset = `inset(0 ${(1 - progress) * 100}% 0 0)`;

  return (
    <div className="craft-bezel w-full max-w-[420px]">
      <div className="craft-bezel-inner p-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {deleted ? (
            <motion.div
              key="deleted"
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{
                type: "spring",
                duration: 0.35 * timeScale,
                bounce: 0,
              }}
              className="flex min-h-[56px] items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
                  Project deleted
                </p>
                <p className="mt-0.5 font-mono text-[0.75rem] leading-[1.4] text-[var(--color-text-muted)]">
                  marioprstyo.pro
                </p>
              </div>

              <button
                type="button"
                onClick={handleUndo}
                className="craft-btn hit-expand inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[9px] ps-3 pe-3.5 text-[0.8125rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
              >
                <RotateCcw
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                />
                <span>Undo</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="active"
              initial={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              transition={{
                type: "spring",
                duration: 0.35 * timeScale,
                bounce: 0,
              }}
              className="flex min-h-[56px] items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
                  design-engineering
                </p>
                <p className="mt-0.5 font-mono text-[0.75rem] leading-[1.4] text-[var(--color-text-muted)]">
                  marioprstyo.pro
                </p>
              </div>

              {/* Tactile hold-to-delete button with clip-path sweep */}
              <button
                type="button"
                onPointerDown={beginHold}
                onPointerUp={endHold}
                onPointerLeave={endHold}
                onPointerCancel={endHold}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onBlur={endHold}
                aria-label="Hold to delete project"
                style={{
                  transform: holding ? "scale(0.96)" : "scale(1)",
                  transitionProperty: "transform",
                  transitionDuration: `${150 * timeScale}ms`,
                  transitionTimingFunction: "var(--ease-out)",
                }}
                className="relative inline-flex h-9 shrink-0 cursor-pointer select-none items-center overflow-hidden rounded-[9px] bg-[var(--color-status-danger-bg)] shadow-[var(--ring-control)]"
              >
                {/* Resting layer */}
                <span className="inline-flex items-center gap-1.5 ps-3 pe-3.5 text-[0.8125rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap text-[var(--color-status-danger-fg)]">
                  <Trash2
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>Hold to delete</span>
                </span>

                {/* Clipped inverted progress fill layer */}
                <span
                  aria-hidden="true"
                  style={{ clipPath: clipInset }}
                  className="pointer-events-none absolute inset-0 inline-flex items-center gap-1.5 bg-[var(--color-status-danger-dot)] ps-3 pe-3.5 text-[0.8125rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap text-white"
                >
                  <Trash2
                    strokeWidth={1.75}
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>Hold to delete</span>
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

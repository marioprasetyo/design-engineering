"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowUpRight, Check } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type ButtonStatus = "idle" | "loading" | "success" | "error";
type OutcomeMode = "success" | "error";

export default function MorphingActionButtonExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();

  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [outcome, setOutcome] = useState<OutcomeMode>("success");
  const [width, setWidth] = useState<number | null>(null);

  const measureRef = useRef<HTMLSpanElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Measure button inner label+icon width so outer button morphs width cleanly (never height/width: auto snap)
  useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [status]);

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) clearTimeout(id);
    };
  }, []);

  function clearTimers() {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  }

  function handleDeploy() {
    if (status === "loading") return;
    clearTimers();
    setStatus("loading");

    const loadTimer = setTimeout(() => {
      setStatus(outcome);
      const resetTimer = setTimeout(() => {
        setStatus("idle");
      }, 1500 * timeScale);
      timersRef.current.push(resetTimer);
    }, 1050 * timeScale);

    timersRef.current.push(loadTimer);
  }

  const buttonTone =
    status === "success"
      ? "bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)] shadow-[var(--ring-control)]"
      : status === "error"
        ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)] shadow-[var(--ring-control)]"
        : "bg-[var(--color-accent-solid)] text-[var(--color-accent-contrast)]";

  return (
    <div className="craft-bezel w-full max-w-[420px]">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Main deploy row */}
        <div className="flex items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
              marioprstyo.pro
            </p>
            <p className="mt-0.5 font-mono text-[0.75rem] leading-[1.4] text-[var(--color-text-muted)]">
              main · production
            </p>
          </div>

          {/* Morphing state button */}
          <motion.button
            type="button"
            disabled={status === "loading"}
            onClick={handleDeploy}
            animate={{
              width: width ?? "auto",
              x: status === "error" ? [0, -5, 5, -3, 2, 0] : 0,
            }}
            transition={{
              width: {
                type: "spring",
                duration: 0.35 * timeScale,
                bounce: 0,
              },
              x: {
                duration: 0.32 * timeScale,
                ease: [0.23, 1, 0.32, 1],
              },
            }}
            whileTap={status === "loading" ? undefined : { scale: 0.96 }}
            className={`relative inline-flex h-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[9px] text-[0.8125rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-[background-color,color] duration-200 [transition-timing-function:var(--ease-out)] disabled:cursor-default ${buttonTone}`}
          >
            {/* Hidden live sizer measuring the exact natural width of the active state */}
            <span
              ref={measureRef}
              aria-hidden="true"
              className="pointer-events-none invisible inline-flex items-center gap-1.5 ps-3 pe-3.5 whitespace-nowrap"
            >
              <span className="h-3.5 w-3.5 shrink-0" />
              <span>
                {status === "idle"
                  ? "Deploy"
                  : status === "loading"
                    ? "Deploying…"
                    : status === "success"
                      ? "Deployed"
                      : "Deploy failed"}
              </span>
            </span>

            {/* Animated visible state */}
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={status}
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{
                  type: "spring",
                  duration: 0.3 * timeScale,
                  bounce: 0,
                }}
                className="absolute inset-0 inline-flex items-center justify-center gap-1.5 ps-3 pe-3.5 whitespace-nowrap"
              >
                {status === "idle" && (
                  <>
                    <ArrowUpRight
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span>Deploy</span>
                  </>
                )}

                {status === "loading" && (
                  <>
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                      style={{
                        animation: `spin ${650 * timeScale}ms linear infinite`,
                      }}
                    >
                      <circle
                        cx="8"
                        cy="8"
                        r="6"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.25"
                        strokeWidth="1.75"
                      />
                      <path
                        d="M 8 2 A 6 6 0 0 1 14 8"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Deploying…</span>
                  </>
                )}

                {status === "success" && (
                  <>
                    <Check
                      strokeWidth={2}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span>Deployed</span>
                  </>
                )}

                {status === "error" && (
                  <>
                    <AlertCircle
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span>Deploy failed</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Quiet outcome switcher footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-4 py-2.5">
          <span className="text-[0.75rem] leading-none text-[var(--color-text-muted)]">
            Outcome
          </span>

          <div
            className="relative inline-flex h-[28px] items-center rounded-[8px] bg-[var(--color-bg-control)] p-[2px]"
            role="tablist"
            aria-label="Simulated deploy outcome"
          >
            {(
              [
                { id: "success", label: "Success" },
                { id: "error", label: "Error" },
              ] as const
            ).map((item) => {
              const active = outcome === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setOutcome(item.id)}
                  className={`relative z-10 h-[24px] rounded-[6px] px-2.5 text-[0.75rem] font-medium leading-none whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? "text-[var(--color-text-primary)]"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`outcome-pill-${uid}`}
                      transition={{
                        type: "spring",
                        duration: 0.35 * timeScale,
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
      </div>

      {/* Live status region for screen readers */}
      <span role="status" className="sr-only">
        {status === "loading"
          ? "Deploying…"
          : status === "success"
            ? "Deployed"
            : status === "error"
              ? "Deploy failed"
              : ""}
      </span>
    </div>
  );
}

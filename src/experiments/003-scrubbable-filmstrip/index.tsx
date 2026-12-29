"use client";

import {
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { motion, useSpring } from "motion/react";
import { useStudioTimeScale } from "@/components/studio-context";

interface SceneFrame {
  id: number;
  label: string;
  timecode: string;
  background: string;
  orb: string;
  orbPos: { x: string; y: string };
}

const SCENES: SceneFrame[] = [
  {
    id: 0,
    label: "Dawn Mist",
    timecode: "00:00",
    background:
      "radial-gradient(120% 110% at 20% 15%, oklch(0.54 0.09 235) 0%, oklch(0.28 0.04 250) 55%, oklch(0.16 0.015 260) 100%)",
    orb: "oklch(0.84 0.09 215)",
    orbPos: { x: "22%", y: "26%" },
  },
  {
    id: 1,
    label: "Cobalt Hour",
    timecode: "00:04",
    background:
      "radial-gradient(120% 110% at 35% 20%, oklch(0.46 0.14 255) 0%, oklch(0.22 0.05 265) 55%, oklch(0.13 0.02 270) 100%)",
    orb: "oklch(0.75 0.14 240)",
    orbPos: { x: "38%", y: "24%" },
  },
  {
    id: 2,
    label: "Amber Noon",
    timecode: "00:08",
    background:
      "radial-gradient(120% 110% at 52% 18%, oklch(0.62 0.14 72) 0%, oklch(0.32 0.07 55) 55%, oklch(0.16 0.02 40) 100%)",
    orb: "oklch(0.88 0.13 82)",
    orbPos: { x: "54%", y: "22%" },
  },
  {
    id: 3,
    label: "Terracotta Dusk",
    timecode: "00:12",
    background:
      "radial-gradient(120% 110% at 68% 22%, oklch(0.55 0.16 32) 0%, oklch(0.27 0.07 20) 56%, oklch(0.15 0.02 15) 100%)",
    orb: "oklch(0.78 0.16 42)",
    orbPos: { x: "66%", y: "28%" },
  },
  {
    id: 4,
    label: "Crimson Horizon",
    timecode: "00:16",
    background:
      "radial-gradient(120% 110% at 74% 34%, oklch(0.5 0.19 352) 0%, oklch(0.24 0.07 345) 58%, oklch(0.14 0.02 320) 100%)",
    orb: "oklch(0.74 0.19 350)",
    orbPos: { x: "72%", y: "36%" },
  },
  {
    id: 5,
    label: "Indigo Rain",
    timecode: "00:20",
    background:
      "radial-gradient(120% 110% at 44% 30%, oklch(0.42 0.13 285) 0%, oklch(0.21 0.05 280) 56%, oklch(0.13 0.015 270) 100%)",
    orb: "oklch(0.72 0.14 295)",
    orbPos: { x: "46%", y: "32%" },
  },
  {
    id: 6,
    label: "Emerald Glow",
    timecode: "00:24",
    background:
      "radial-gradient(120% 110% at 28% 28%, oklch(0.48 0.12 162) 0%, oklch(0.23 0.05 170) 56%, oklch(0.13 0.015 180) 100%)",
    orb: "oklch(0.78 0.14 155)",
    orbPos: { x: "30%", y: "30%" },
  },
];

const TICK_COUNT = 29;
const TOTAL_SECONDS = 24;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function formatTimecode(ratio: number) {
  const totalSec = ratio * TOTAL_SECONDS;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const frames = Math.floor((totalSec % 1) * 24);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

export default function ScrubbableFilmstripExperiment() {
  const { timeScale } = useStudioTimeScale();
  const trackRef = useRef<HTMLDivElement>(null);

  const [ratio, setRatio] = useState(0.34);
  const [scrubbing, setScrubbing] = useState(false);
  const [hovering, setHovering] = useState(false);

  const springRatio = useSpring(0.34, {
    stiffness: 420 / timeScale,
    damping: 36,
    mass: 0.6,
  });

  const activeIndex = clamp(
    Math.round(ratio * (SCENES.length - 1)),
    0,
    SCENES.length - 1
  );
  const activeScene = SCENES[activeIndex];
  const isActive = scrubbing || hovering;

  function updateFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = clamp((clientX - rect.left) / rect.width, 0, 1);
    setRatio(next);
    springRatio.set(next);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setScrubbing(true);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (scrubbing || hovering) {
      updateFromClientX(e.clientX);
    }
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setScrubbing(false);
  }

  // Clamp floating preview card cleanly inside [14%, 86%] so it never clips outside edges
  const previewLeftPct = clamp(ratio * 100, 16, 84);

  return (
    <div className="craft-bezel w-full max-w-[492px] select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Main 16:9 preview frame */}
        <div
          className="relative aspect-[16/10] w-full overflow-hidden p-4 text-white"
          style={{
            background: activeScene.background,
            transition: `background ${320 * timeScale}ms var(--ease-out)`,
          }}
        >
          {/* Animated ambient light orb */}
          <motion.div
            aria-hidden="true"
            animate={{
              left: activeScene.orbPos.x,
              top: activeScene.orbPos.y,
            }}
            transition={{
              type: "spring",
              duration: 0.55 * timeScale,
              bounce: 0,
            }}
            className="pointer-events-none absolute h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-2xl"
            style={{
              background: `radial-gradient(circle, ${activeScene.orb} 0%, transparent 70%)`,
            }}
          />

          {/* Subtle horizon framing marks */}
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-black/25 px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums text-white/90 backdrop-blur-xs">
                {formatTimecode(ratio)}
              </span>
              <span className="font-mono text-[0.6875rem] leading-none tabular-nums text-white/65">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(SCENES.length).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[1rem] font-medium leading-[1.2] tracking-[-0.015em] text-white">
                  {activeScene.label}
                </p>
                <p className="mt-1 font-mono text-[0.6875rem] leading-none text-white/65">
                  Scrub timeline below
                </p>
              </div>

              {/* Mini scene dot strip */}
              <div className="flex items-center gap-1">
                {SCENES.map((scene, idx) => (
                  <span
                    key={scene.id}
                    className={`h-1.5 rounded-full transition-all duration-200 [transition-timing-function:var(--ease-out)] ${
                      idx === activeIndex ? "w-4 bg-white" : "w-1.5 bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom tactile filmstrip scrubber + floating preview */}
        <div className="relative border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-4 pb-4 pt-5">
          {/* Floating magnified frame thumbnail while scrubbing/hovering */}
          <motion.div
            aria-hidden="true"
            animate={{
              opacity: isActive ? 1 : 0,
              y: isActive ? 0 : 6,
              scale: isActive ? 1 : 0.94,
            }}
            transition={{
              type: "spring",
              duration: 0.28 * timeScale,
              bounce: 0,
            }}
            style={{ left: `${previewLeftPct}%` }}
            className="pointer-events-none absolute -top-[74px] z-20 w-[112px] -translate-x-1/2 rounded-[10px] bg-[var(--color-bg-surface)] p-1 shadow-[var(--ring-control-hover)]"
          >
            <div
              className="flex aspect-video w-full items-end justify-between rounded-[6px] p-1.5 text-white"
              style={{ background: activeScene.background }}
            >
              <span className="font-mono text-[0.5625rem] leading-none tabular-nums text-white/90">
                {formatTimecode(ratio)}
              </span>
            </div>
          </motion.div>

          {/* Interactive 29-tick filmstrip track */}
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Scrub timeline"
            aria-valuemin={0}
            aria-valuemax={TOTAL_SECONDS}
            aria-valuenow={Math.round(ratio * TOTAL_SECONDS)}
            onPointerEnter={(e) => {
              setHovering(true);
              updateFromClientX(e.clientX);
            }}
            onPointerLeave={() => {
              if (!scrubbing) setHovering(false);
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                setRatio((r) => clamp(r + 1 / (SCENES.length - 1), 0, 1));
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setRatio((r) => clamp(r - 1 / (SCENES.length - 1), 0, 1));
              }
            }}
            className="relative flex h-10 w-full cursor-ew-resize items-end justify-between px-1"
          >
            {/* Active playhead line */}
            <div
              aria-hidden="true"
              style={{ left: `${ratio * 100}%` }}
              className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] -translate-x-1/2 rounded-full bg-[var(--color-guide-line)]"
            />

            {/* Distance-weighted magnifying ticks */}
            {Array.from({ length: TICK_COUNT }).map((_, i) => {
              const tickRatio = i / (TICK_COUNT - 1);
              const dist = Math.abs(tickRatio - ratio);
              const lift = isActive
                ? Math.exp(-Math.pow(dist / 0.095, 2))
                : Math.exp(-Math.pow(dist / 0.06, 2)) * 0.45;
              const isMajor = i % 4 === 0;
              const baseH = isMajor ? 14 : 9;
              const height = Math.round(baseH + lift * 18);
              const passed = tickRatio <= ratio;

              return (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{
                    height: `${height}px`,
                    transition: scrubbing
                      ? "height 60ms linear"
                      : `height ${180 * timeScale}ms var(--ease-out)`,
                  }}
                  className={`w-[2px] rounded-full ${
                    dist < 0.025
                      ? "bg-[var(--color-guide-line)]"
                      : passed
                        ? "bg-[var(--color-text-primary)]/75"
                        : "bg-[var(--color-border-control)]"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

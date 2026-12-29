"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type PillState = "idle" | "music" | "timer" | "expanded";

interface Track {
  id: string;
  title: string;
  artist: string;
  cover: string;
  durationSec: number;
  accent: string;
}

const TRACKS: Track[] = [
  {
    id: "terracotta-noon",
    title: "Terracotta Noon",
    artist: "Studio Tape 01",
    cover: "/media/covers/cover-02.jpg",
    durationSec: 214,
    accent: "#F59E0B",
  },
  {
    id: "emerald-prism",
    title: "Emerald Prism",
    artist: "Studio Tape 02",
    cover: "/media/covers/cover-03.jpg",
    durationSec: 196,
    accent: "#38BDF8",
  },
];

const STATES: {
  id: PillState;
  label: string;
  width: number;
  height: number;
  radius: number;
}[] = [
  { id: "idle", label: "Idle", width: 132, height: 36, radius: 18 },
  { id: "music", label: "Music", width: 236, height: 42, radius: 21 },
  { id: "timer", label: "Timer", width: 238, height: 42, radius: 21 },
  { id: "expanded", label: "Player", width: 348, height: 156, radius: 28 },
];

const BAR_HEIGHTS = [
  [5, 13, 7, 14, 5],
  [12, 6, 15, 7, 12],
  [7, 15, 6, 12, 7],
  [14, 7, 12, 5, 14],
];

function formatClock(totalSec: number) {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function DynamicPillExperiment() {
  const uid = useId();
  const { timeScale } = useStudioTimeScale();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [state, setState] = useState<PillState>("music");
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [trackSec, setTrackSec] = useState(74);

  const [timerRunning, setTimerRunning] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(168);

  const track = TRACKS[trackIndex];
  const activeCfg = STATES.find((s) => s.id === state) ?? STATES[0];

  // Real live playback progression for the active track
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setTrackSec((prev) => (prev + 1 < track.durationSec ? prev + 1 : 0));
    }, 1000 * timeScale);
    return () => clearInterval(id);
  }, [playing, track.durationSec, timeScale]);

  // Real live countdown for the focus timer
  useEffect(() => {
    if (state !== "timer" || !timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 180));
    }, 1000 * timeScale);
    return () => clearInterval(id);
  }, [state, timerRunning, timeScale]);

  function switchTrack(delta: number) {
    setTrackIndex((prev) => (prev + delta + TRACKS.length) % TRACKS.length);
    setTrackSec(0);
    setPlaying(true);
  }

  function handleSeekProgress(e: PointerEvent<HTMLDivElement>) {
    const el = progressBarRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setTrackSec(Math.round(ratio * track.durationSec));
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % STATES.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + STATES.length) % STATES.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = STATES.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      setState(STATES[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  const trackPct = `${Math.min(100, (trackSec / track.durationSec) * 100)}%`;

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-8 select-none">
      {/* Fixed-height anchor zone so expanding never pushes controls below */}
      <div className="flex h-[180px] w-full items-center justify-center">
        <motion.div
          animate={{
            width: activeCfg.width,
            height: activeCfg.height,
            borderRadius: activeCfg.radius,
          }}
          transition={{
            type: "spring",
            duration: 0.46 * timeScale,
            bounce: 0.1,
          }}
          onClick={() => {
            if (state === "music") setState("expanded");
            else if (state === "expanded") setState("music");
          }}
          className={`relative overflow-hidden bg-[#121211] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_14px_32px_-12px_rgba(0,0,0,0.45)] ${
            state === "music" || state === "expanded" ? "cursor-pointer" : ""
          }`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {state === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(5px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.92, filter: "blur(5px)" }}
                transition={{
                  type: "spring",
                  duration: 0.34 * timeScale,
                  bounce: 0,
                }}
                className="flex h-full w-full items-center justify-center gap-2 px-4"
              >
                <span className="h-2 w-2 rounded-full bg-[#30A46C]" />
                <span className="text-[0.75rem] font-medium leading-none tracking-[-0.01em] text-white/90">
                  Live · Ready
                </span>
              </motion.div>
            )}

            {state === "music" && (
              <motion.div
                key="music"
                initial={{ opacity: 0, scale: 0.94, filter: "blur(5px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(5px)" }}
                transition={{
                  type: "spring",
                  duration: 0.34 * timeScale,
                  bounce: 0,
                }}
                className="flex h-full w-full items-center justify-between gap-3 px-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={track.cover}
                    alt=""
                    className="h-6 w-6 shrink-0 rounded-[7px] object-cover outline-1 -outline-offset-1 outline-white/15"
                  />
                  <span className="truncate text-[0.75rem] font-medium leading-none text-white/95">
                    {track.title}
                  </span>
                </div>

                {/* Live animated equalizer */}
                <div
                  aria-hidden="true"
                  className="flex h-4 shrink-0 items-center gap-[2.5px] pe-1"
                >
                  {BAR_HEIGHTS.map((heights, idx) => (
                    <motion.span
                      key={idx}
                      animate={{ height: playing ? heights : 4 }}
                      transition={{
                        duration: (0.85 + idx * 0.12) * timeScale,
                        repeat: playing ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                      style={{ backgroundColor: track.accent }}
                      className="w-[2.5px] rounded-full"
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {state === "timer" && (
              <motion.div
                key="timer"
                initial={{ opacity: 0, scale: 0.94, filter: "blur(5px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(5px)" }}
                transition={{
                  type: "spring",
                  duration: 0.34 * timeScale,
                  bounce: 0,
                }}
                className="flex h-full w-full items-center justify-between gap-3 px-3"
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={timerRunning ? "Pause timer" : "Resume timer"}
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/12 text-[#FBBF24] transition-colors hover:bg-white/20"
                  >
                    {timerRunning ? (
                      <Pause
                        strokeWidth={2}
                        aria-hidden="true"
                        className="h-3 w-3 fill-current"
                      />
                    ) : (
                      <Play
                        strokeWidth={2}
                        aria-hidden="true"
                        className="ms-0.5 h-3 w-3 fill-current"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Reset timer"
                    onClick={() => setSecondsLeft(180)}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-3 w-3"
                    />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0">
                    <circle
                      cx="10"
                      cy="10"
                      r="7.5"
                      fill="none"
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="10"
                      cy="10"
                      r="7.5"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={47.1}
                      strokeDashoffset={47.1 * (1 - secondsLeft / 180)}
                      transform="rotate(-90 10 10)"
                    />
                  </svg>
                  <span className="font-mono text-[0.9375rem] font-medium leading-none tabular-nums text-[#FBBF24]">
                    {formatClock(secondsLeft)}
                  </span>
                </div>
              </motion.div>
            )}

            {state === "expanded" && (
              <motion.div
                key="expanded"
                initial={{ opacity: 0, scale: 0.95, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.95, filter: "blur(6px)" }}
                transition={{
                  type: "spring",
                  duration: 0.38 * timeScale,
                  bounce: 0,
                }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-full flex-col justify-between p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={track.cover}
                      alt={track.title}
                      className="h-11 w-11 shrink-0 rounded-[12px] object-cover outline-1 -outline-offset-1 outline-white/15"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[0.875rem] font-medium leading-[1.25] tracking-[-0.015em] text-white">
                        {track.title}
                      </p>
                      <p className="mt-0.5 truncate text-[0.75rem] leading-[1.3] text-white/55">
                        {track.artist}
                      </p>
                    </div>
                  </div>

                  {/* Animated equalizer */}
                  <div
                    aria-hidden="true"
                    className="flex h-4 shrink-0 items-center gap-[2.5px]"
                  >
                    {BAR_HEIGHTS.map((heights, idx) => (
                      <motion.span
                        key={idx}
                        animate={{ height: playing ? heights : 4 }}
                        transition={{
                          duration: (0.85 + idx * 0.12) * timeScale,
                          repeat: playing ? Infinity : 0,
                          ease: "easeInOut",
                        }}
                        style={{ backgroundColor: track.accent }}
                        className="w-[2.5px] rounded-full"
                      />
                    ))}
                  </div>
                </div>

                {/* Clickable scrubbable progress bar */}
                <div className="flex items-center gap-2.5 font-mono text-[0.625rem] leading-none tabular-nums text-white/55">
                  <span className="w-7">{formatClock(trackSec)}</span>
                  <div
                    ref={progressBarRef}
                    onPointerDown={handleSeekProgress}
                    className="flex h-4 flex-1 cursor-pointer items-center"
                  >
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/16">
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-150"
                        style={{ width: trackPct }}
                      />
                    </div>
                  </div>
                  <span className="w-7 text-end">
                    {formatClock(track.durationSec)}
                  </span>
                </div>

                {/* Working transport controls */}
                <div className="flex items-center justify-center gap-6">
                  <button
                    type="button"
                    onClick={() => switchTrack(-1)}
                    aria-label="Previous track"
                    className="text-white/65 transition-colors duration-150 hover:text-white active:scale-95"
                  >
                    <SkipBack
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-4 w-4 fill-current"
                    />
                  </button>
                  <button
                    type="button"
                    aria-label={playing ? "Pause track" : "Play track"}
                    onClick={() => setPlaying((p) => !p)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#121211] transition-transform duration-150 active:scale-95"
                  >
                    {playing ? (
                      <Pause
                        strokeWidth={2}
                        aria-hidden="true"
                        className="h-3.5 w-3.5 fill-current"
                      />
                    ) : (
                      <Play
                        strokeWidth={2}
                        aria-hidden="true"
                        className="ms-0.5 h-3.5 w-3.5 fill-current"
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTrack(1)}
                    aria-label="Next track"
                    className="text-white/65 transition-colors duration-150 hover:text-white active:scale-95"
                  >
                    <SkipForward
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="h-4 w-4 fill-current"
                    />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Quiet state switcher */}
      <div
        className="relative inline-flex h-[34px] items-center rounded-[10px] bg-[var(--color-bg-control)] p-[3px]"
        role="tablist"
        aria-label="Dynamic pill state"
      >
        {STATES.map((item, index) => {
          const active = state === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setState(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`relative z-10 h-7 rounded-[7px] px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap transition-colors duration-150 [transition-timing-function:var(--ease-out)] ${
                active
                  ? "text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`pill-state-tab-${uid}`}
                  transition={{
                    type: "spring",
                    duration: 0.38 * timeScale,
                    bounce: 0,
                  }}
                  className="absolute inset-0 -z-10 rounded-[7px] bg-[var(--color-bg-surface)] shadow-[var(--ring-control)]"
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

"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

const TICK_COUNT = 31;

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function formatTime(sec: number) {
  const safe = Number.isFinite(sec) && sec >= 0 ? sec : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function ScrubbableFilmstripExperiment() {
  const { timeScale } = useStudioTimeScale();

  const mainVideoRef = useRef<HTMLVideoElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [isDark, setIsDark] = useState(false);
  const [duration, setDuration] = useState(9.68);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);

  // Sync real video source with active Light/Dark theme
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const videoSrc = isDark
    ? "/videos/nested-radius-lab-dark.mp4"
    : "/videos/nested-radius-lab-light.mp4";

  // Keep playhead synced smoothly at 60fps while playing
  useEffect(() => {
    if (!playing || scrubbing) return;
    let rafId = 0;
    const tick = () => {
      const v = mainVideoRef.current;
      if (v) setCurrentTime(v.currentTime);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, scrubbing]);

  // Respect studio slow-mo playback rate
  useEffect(() => {
    if (mainVideoRef.current) {
      mainVideoRef.current.playbackRate = 1 / timeScale;
    }
  }, [timeScale, videoSrc]);

  const playRatio = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;
  const activeRatio = hoverRatio ?? playRatio;
  const isInteracting = scrubbing || hoverRatio !== null;

  function ratioFromClientX(clientX: number) {
    const el = trackRef.current;
    if (!el) return playRatio;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return playRatio;
    return clamp((clientX - rect.left) / rect.width, 0, 1);
  }

  function seekMain(ratio: number) {
    const targetTime = ratio * duration;
    setCurrentTime(targetTime);
    if (mainVideoRef.current) {
      mainVideoRef.current.currentTime = targetTime;
    }
  }

  function seekPreview(ratio: number) {
    if (previewVideoRef.current && duration > 0) {
      previewVideoRef.current.currentTime = ratio * duration;
    }
  }

  function togglePlay() {
    const v = mainVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.playbackRate = 1 / timeScale;
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = ratioFromClientX(e.clientX);
    setScrubbing(true);
    setHoverRatio(r);
    if (mainVideoRef.current && !mainVideoRef.current.paused) {
      mainVideoRef.current.pause();
      setPlaying(false);
    }
    seekMain(r);
    seekPreview(r);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const r = ratioFromClientX(e.clientX);
    setHoverRatio(r);
    seekPreview(r);
    if (scrubbing) {
      seekMain(r);
    }
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setScrubbing(false);
  }

  const previewLeftPct = clamp(activeRatio * 100, 16, 84);

  return (
    <div className="craft-bezel w-full max-w-[508px] select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Real 16:9 video viewport */}
        <div
          onClick={togglePlay}
          className="relative aspect-video w-full cursor-pointer overflow-hidden bg-[var(--color-bg-stage)]"
        >
          <video
            key={videoSrc}
            ref={mainVideoRef}
            src={videoSrc}
            muted
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) {
                setDuration(d);
                e.currentTarget.currentTime = 1.4;
                setCurrentTime(1.4);
              }
            }}
            className="h-full w-full object-cover"
          />

          {/* Quiet live timecode badge */}
          <div className="pointer-events-none absolute start-3 top-3 rounded-full bg-[var(--color-bg-surface)]/90 px-2.5 py-1 font-mono text-[0.6875rem] leading-none tabular-nums text-[var(--color-text-primary)] shadow-[var(--ring-control)] backdrop-blur-xs">
            {formatTime(currentTime)}{" "}
            <span className="text-[var(--color-text-muted)]">
              / {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Bottom filmstrip timeline + live synchronized video preview */}
        <div className="relative flex items-center gap-3 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3.5 py-3">
          {/* Play / Pause button */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className="craft-btn hit-expand flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]"
          >
            {playing ? (
              <Pause
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-current"
              />
            ) : (
              <Play
                strokeWidth={1.75}
                aria-hidden="true"
                className="ms-0.5 h-3.5 w-3.5 fill-current"
              />
            )}
          </button>

          {/* Scrubbable 31-tick track */}
          <div className="relative flex-1">
            {/* Floating live frame preview synced to hovered/scrubbed timestamp */}
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: isInteracting ? 1 : 0,
                y: isInteracting ? 0 : 6,
                scale: isInteracting ? 1 : 0.94,
              }}
              transition={{
                type: "spring",
                duration: 0.26 * timeScale,
                bounce: 0,
              }}
              style={{ left: `${previewLeftPct}%` }}
              className="pointer-events-none absolute -top-[92px] z-20 w-[124px] -translate-x-1/2 rounded-[10px] bg-[var(--color-bg-surface)] p-1 shadow-[var(--ring-control-hover)]"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-[6px] bg-[var(--color-bg-stage)]">
                <video
                  key={`preview-${videoSrc}`}
                  ref={previewVideoRef}
                  src={videoSrc}
                  muted
                  playsInline
                  preload="auto"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 end-1 rounded-[4px] bg-black/70 px-1.5 py-0.5 font-mono text-[0.5625rem] leading-none tabular-nums text-white">
                  {formatTime(activeRatio * duration)}
                </span>
              </div>
            </motion.div>

            <div
              ref={trackRef}
              role="slider"
              tabIndex={0}
              aria-label="Scrub video timeline"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration * 10) / 10}
              aria-valuenow={Math.round(currentTime * 10) / 10}
              onPointerEnter={(e) => {
                const r = ratioFromClientX(e.clientX);
                setHoverRatio(r);
                seekPreview(r);
              }}
              onPointerLeave={() => {
                if (!scrubbing) setHoverRatio(null);
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  seekMain(clamp(playRatio + 0.05, 0, 1));
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  seekMain(clamp(playRatio - 0.05, 0, 1));
                } else if (e.key === " ") {
                  e.preventDefault();
                  togglePlay();
                }
              }}
              className="relative flex h-9 w-full cursor-ew-resize items-end justify-between px-1"
            >
              {/* Active playhead line */}
              <div
                aria-hidden="true"
                style={{ left: `${playRatio * 100}%` }}
                className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] -translate-x-1/2 rounded-full bg-[var(--color-guide-line)]"
              />

              {/* Gaussian-magnifying timeline ticks */}
              {Array.from({ length: TICK_COUNT }).map((_, i) => {
                const tickRatio = i / (TICK_COUNT - 1);
                const dist = Math.abs(tickRatio - activeRatio);
                const lift = isInteracting
                  ? Math.exp(-Math.pow(dist / 0.09, 2))
                  : Math.exp(-Math.pow(dist / 0.055, 2)) * 0.4;
                const baseH = i % 5 === 0 ? 13 : 8;
                const height = Math.round(baseH + lift * 16);
                const passed = tickRatio <= playRatio;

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
                      dist < 0.024 && isInteracting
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
    </div>
  );
}

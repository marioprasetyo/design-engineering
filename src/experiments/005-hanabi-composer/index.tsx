"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { ArrowUp, Check, Plus, Sparkles } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  hue: string;
  trail: { x: number; y: number }[];
  kind: "kamuro" | "kiku";
}

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  size: number;
  twinklePhase: number;
  kind: "kamuro" | "kiku";
}

// Restrained champagne, pearl, rose-gold & warm amber palette (luxury watchmaker hanabi)
const HANABI_PALETTES = [
  ["#fff6df", "#f7dc94", "#eab860", "#d49742"], // Classic Champagne Kamuro
  ["#fff5ee", "#f6c9b8", "#e8a293", "#f7df9e"], // Rose Pearl Kiku
  ["#f8f9ff", "#e8ecf8", "#f7df9c", "#d9c29c"], // Silver Starlight & Gold
] as const;

const PROMPTS = [
  "Ship something unforgettable in 2027",
  "Build quieter, sharper interfaces in 2027",
  "Happy New Year 2027 — keep crafting",
];

export default function HanabiComposerExperiment() {
  const { timeScale } = useStudioTimeScale();
  const timeScaleRef = useRef(timeScale);
  timeScaleRef.current = timeScale;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rimGlowRef = useRef<HTMLDivElement>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const rimEnergyRef = useRef(0);
  const paletteIdxRef = useRef(0);

  const [prompt, setPrompt] = useState(PROMPTS[0]);
  const [sent, setSent] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const launchShell = useCallback(
    (xNorm: number, targetYNorm: number, kind: "kamuro" | "kiku" = "kamuro") => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const x = w * xNorm;
      const targetY = h * targetYNorm;
      const travel = Math.max(40, h - targetY);
      // Initial upward velocity calibrated so rocket arcs gracefully and peaks near targetY
      const vy = -Math.sqrt(2 * 0.085 * travel) - 0.85;

      rocketsRef.current.push({
        x,
        y: h + 4,
        vx: (Math.random() - 0.5) * 0.45,
        vy,
        targetY,
        hue: "#fae4a8",
        trail: [{ x, y: h + 4 }],
        kind,
      });
    },
    []
  );

  const triggerFinale = useCallback(() => {
    if (reducedMotion) return;
    launchShell(0.5, 0.34, "kamuro");
    window.setTimeout(() => launchShell(0.26, 0.44, "kiku"), 180 * timeScaleRef.current);
    window.setTimeout(() => launchShell(0.74, 0.42, "kamuro"), 340 * timeScaleRef.current);
  }, [launchShell, reducedMotion]);

  // Retina 60fps Hanabi physics loop (zero React state updates per frame)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Static twinkling starlight for reduced motion
    if (reducedMotion) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const stars = [
        [0.18, 0.36, 1.4, 0.55],
        [0.32, 0.52, 1.1, 0.4],
        [0.5, 0.32, 2.0, 0.85],
        [0.64, 0.46, 1.3, 0.5],
        [0.82, 0.38, 1.5, 0.65],
        [0.44, 0.64, 1.0, 0.35],
      ];
      for (const [sx, sy, sr, alpha] of stars) {
        ctx.fillStyle = `rgba(248, 224, 158, ${alpha})`;
        ctx.beginPath();
        ctx.arc(w * sx, h * sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      return () => ro.disconnect();
    }

    const burst = (rocket: Rocket) => {
      const palette =
        HANABI_PALETTES[paletteIdxRef.current % HANABI_PALETTES.length];
      paletteIdxRef.current += 1;

      const isKamuro = rocket.kind === "kamuro";
      const count = isKamuro ? 44 : 36;
      const baseSpeed = isKamuro ? 2.15 : 1.95;

      // Trigger subtle reflected champagne glint along composer top seam
      rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.85);

      for (let i = 0; i < count; i += 1) {
        // Golden-angle / even radial bloom with organic velocity jitter
        const angle =
          (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = baseSpeed * (0.48 + Math.random() * 0.62);
        const color = palette[i % palette.length];

        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          px: rocket.x,
          py: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          age: 0,
          life: isKamuro ? 74 + Math.random() * 34 : 56 + Math.random() * 24,
          color,
          size: isKamuro ? 1.15 : 1.35,
          twinklePhase: Math.random() * Math.PI * 2,
          kind: rocket.kind,
        });
      }

      // Inner pearl core ring
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        const speed = 0.72 + Math.random() * 0.28;
        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          px: rocket.x,
          py: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 36 + Math.random() * 14,
          color: "#fff8e8",
          size: 1.0,
          twinklePhase: Math.random() * Math.PI * 2,
          kind: "kiku",
        });
      }
    };

    // Initial welcoming hanabi shell shortly after mount
    let autoTimer = 18;
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const rawDt = Math.min(32, now - lastTs);
      lastTs = now;
      // Scale smoothly by studio 0.25x slow-mo (1.0 = normal 60fps step)
      const step = (rawDt / 16.6667) / timeScaleRef.current;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      // Soft trail persistence using destination-out so sky background stays spotless
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.45, 0.16 * step)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      // Ambient gentle cadence when idle
      autoTimer -= step;
      if (autoTimer <= 0 && rocketsRef.current.length === 0 && sparksRef.current.length < 28) {
        const lanes = [0.28, 0.52, 0.72, 0.4, 0.64];
        const lane = lanes[paletteIdxRef.current % lanes.length];
        launchShell(lane, 0.34 + Math.random() * 0.16, paletteIdxRef.current % 2 === 0 ? "kamuro" : "kiku");
        autoTimer = 105 + Math.random() * 45;
      }

      // Step rising rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.x += r.vx * step;
        r.y += r.vy * step;
        r.vy += 0.085 * step;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        // Draw hair-thin rising silk tail
        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let i = 1; i < r.trail.length; i += 1) {
            ctx.lineTo(r.trail[i].x, r.trail[i].y);
          }
          ctx.strokeStyle = "rgba(250, 228, 168, 0.55)";
          ctx.lineWidth = 1.1;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Bright rocket tip
        ctx.fillStyle = "#fff8e8";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.35, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.25) {
          burst(r);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Step blooming hanabi embers (Kamuro weeping-willow drag + gravity + twinkle)
      const nextSparks: Spark[] = [];
      for (const s of sparksRef.current) {
        s.px = s.x;
        s.py = s.y;
        const drag = Math.pow(s.kind === "kamuro" ? 0.964 : 0.952, step);
        s.vx *= drag;
        s.vy *= drag;
        s.vy += (s.kind === "kamuro" ? 0.032 : 0.024) * step;
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.age += step;

        if (s.age >= s.life) continue;

        const progress = s.age / s.life;
        // Smooth ease-out fade + delicate late-stage golden twinkle
        const twinkle =
          progress > 0.45
            ? 0.65 + 0.35 * Math.sin(s.age * 0.55 + s.twinklePhase)
            : 1;
        const alpha = Math.max(0, (1 - Math.pow(progress, 1.65)) * twinkle);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * 0.92;
        ctx.lineWidth = s.size * (1 - progress * 0.45);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Subtle glowing spark head
        ctx.fillStyle = "#fffaf0";
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(0.45, s.size * 0.65 * (1 - progress * 0.5)), 0, Math.PI * 2);
        ctx.fill();

        nextSparks.push(s);
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      // Update reflected champagne rim glow directly via DOM ref (zero React re-renders)
      rimEnergyRef.current = Math.max(0, rimEnergyRef.current - 0.022 * step);
      if (rimGlowRef.current) {
        rimGlowRef.current.style.opacity = String(
          (0.18 + rimEnergyRef.current * 0.82).toFixed(3)
        );
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [launchShell, reducedMotion]);

  function handleSkyClick(e: MouseEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.min(0.88, Math.max(0.12, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.min(0.62, Math.max(0.22, (e.clientY - rect.top) / rect.height));
    launchShell(xNorm, yNorm, Math.random() > 0.4 ? "kamuro" : "kiku");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    triggerFinale();
    setSent(true);
    window.setTimeout(() => {
      setSent(false);
    }, 1350);
  }

  function cyclePrompt() {
    const idx = PROMPTS.indexOf(prompt);
    setPrompt(PROMPTS[(idx + 1) % PROMPTS.length]);
    launchShell(0.5, 0.36, "kamuro");
  }

  return (
    <div className="craft-bezel w-[460px] max-w-full shrink-0 select-none">
      <div className="craft-bezel-inner overflow-hidden">
        {/* Top Hanabi 2027 Glamor Canopy — midnight lacquer sky integrated directly above composer */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleSkyClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerFinale();
            }
          }}
          aria-label="Launch 2027 hanabi firework"
          style={{
            background:
              "radial-gradient(120% 100% at 50% 100%, oklch(0.21 0.032 72) 0%, oklch(0.13 0.012 260) 58%, oklch(0.105 0.008 265) 100%)",
          }}
          className="relative h-[156px] w-full cursor-crosshair overflow-hidden"
        >
          {/* Ambient champagne horizon aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 -bottom-8 h-16 rounded-full opacity-40 blur-2xl"
            style={{
              background:
                "radial-gradient(ellipse at center, oklch(0.84 0.13 82) 0%, transparent 72%)",
            }}
          />

          {/* Retina 60fps Hanabi particle canvas */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {/* Quiet editorial 2027 crown header */}
          <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-3.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[0.12em] text-[#f5dfb0]/80">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#f5d58a] shadow-[0_0_8px_#f5d58a]"
              />
              2027
            </span>
            <span className="font-mono text-[0.625rem] tracking-[0.04em] text-white/40">
              hanabi · click sky
            </span>
          </div>

          {/* Reflected champagne specular seam along the bottom edge of the canopy */}
          <div
            ref={rimGlowRef}
            aria-hidden="true"
            style={{
              opacity: 0.25,
              background:
                "linear-gradient(90deg, transparent 6%, rgba(248, 224, 158, 0.78) 50%, transparent 94%)",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
          />
        </div>

        {/* Clean, minimal UI Composer fused cleanly beneath the Hanabi crown */}
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--color-bg-surface)] px-4 pb-3.5 pt-3.5"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="New Year 2027 message"
            placeholder="Write a wish for 2027…"
            spellCheck={false}
            className="w-full bg-transparent text-[0.875rem] leading-[1.45] tracking-[-0.01em] text-[var(--color-text-primary)] !outline-none placeholder:text-[var(--color-text-muted)]"
          />

          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cyclePrompt}
                aria-label="Cycle 2027 prompt"
                title="Try another 2027 prompt"
                className="craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-full"
              >
                <Plus
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </button>

              <button
                type="button"
                onClick={triggerFinale}
                className="craft-btn hit-expand inline-flex h-7 items-center gap-1.5 rounded-full ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em]"
              >
                <Sparkles
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3 w-3 text-[#d4a348] dark:text-[#f5d58a]"
                />
                <span>Finale</span>
              </button>
            </div>

            <button
              type="submit"
              aria-label={sent ? "Sent" : "Send and launch hanabi"}
              className="craft-btn-primary hit-expand relative inline-flex h-8 w-8 items-center justify-center rounded-full"
            >
              <span
                className={`icon-swap absolute inset-0 flex items-center justify-center ${
                  sent ? "icon-swap-hidden" : "icon-swap-visible"
                }`}
              >
                <ArrowUp
                  strokeWidth={2}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </span>
              <span
                className={`icon-swap absolute inset-0 flex items-center justify-center ${
                  sent ? "icon-swap-visible" : "icon-swap-hidden"
                }`}
              >
                <Check
                  strokeWidth={2.25}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

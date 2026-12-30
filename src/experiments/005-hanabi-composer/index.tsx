"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { ArrowUp, Check, Mic, Paperclip, Plus } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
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
  headColor: string;
  size: number;
  twinklePhase: number;
  kind: "kamuro" | "kiku";
}

// Luminous champagne & rose-gold on dark; rich burnished gold & warm bronze on light
const DARK_PALETTES = [
  ["#fff6df", "#f7dc94", "#eab860", "#d49742"],
  ["#fff4ec", "#f6c9b8", "#e8a293", "#f7df9e"],
  ["#f8f9ff", "#e8ecf8", "#f7df9c", "#d9c29c"],
] as const;

const LIGHT_PALETTES = [
  ["#a66d10", "#c98a1c", "#de9e2a", "#8f5c0d"],
  ["#b55d46", "#d17a5e", "#c98a1c", "#9c4e3b"],
  ["#8c6b2f", "#b88a32", "#c79a42", "#6e5424"],
] as const;

export default function HanabiComposerExperiment() {
  const { timeScale } = useStudioTimeScale();
  const timeScaleRef = useRef(timeScale);
  timeScaleRef.current = timeScale;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rimGlowRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const rimEnergyRef = useRef(0);
  const paletteIdxRef = useRef(0);
  const isDarkRef = useRef(false);

  const [prompt, setPrompt] = useState("Happy New Year 2027");
  const [sent, setSent] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      isDarkRef.current = root.classList.contains("dark");
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    return () => {
      obs.disconnect();
      mq.removeEventListener("change", syncMotion);
    };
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
      const travel = Math.max(48, h - targetY);
      const vy = -Math.sqrt(2 * 0.088 * travel) - 0.75;

      rocketsRef.current.push({
        x,
        y: h + 2,
        vx: (Math.random() - 0.5) * 0.35,
        vy,
        targetY,
        trail: [{ x, y: h + 2 }],
        kind,
      });
    },
    []
  );

  const launchCelebration = useCallback(() => {
    if (reducedMotion) return;
    launchShell(0.5, 0.36, "kamuro");
    window.setTimeout(
      () => launchShell(0.28, 0.48, "kiku"),
      170 * timeScaleRef.current
    );
    window.setTimeout(
      () => launchShell(0.72, 0.44, "kamuro"),
      320 * timeScaleRef.current
    );
  }, [launchShell, reducedMotion]);

  // Retina 60fps open-air Hanabi canvas above the composer (zero React state updates per frame)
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

    if (reducedMotion) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const stars = [
        [0.24, 0.48, 1.3, 0.5],
        [0.42, 0.36, 1.1, 0.4],
        [0.5, 0.42, 1.8, 0.75],
        [0.64, 0.4, 1.2, 0.45],
        [0.78, 0.52, 1.4, 0.55],
      ];
      for (const [sx, sy, sr, alpha] of stars) {
        ctx.fillStyle = isDarkRef.current
          ? `rgba(248, 224, 158, ${alpha})`
          : `rgba(184, 126, 26, ${alpha})`;
        ctx.beginPath();
        ctx.arc(w * sx, h * sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      return () => ro.disconnect();
    }

    const burst = (rocket: Rocket) => {
      const dark = isDarkRef.current;
      const palettes = dark ? DARK_PALETTES : LIGHT_PALETTES;
      const palette = palettes[paletteIdxRef.current % palettes.length];
      paletteIdxRef.current += 1;

      const isKamuro = rocket.kind === "kamuro";
      const count = isKamuro ? 46 : 36;
      const baseSpeed = isKamuro ? 2.35 : 2.05;
      const headColor = dark ? "#fffaf0" : "#7a4e08";

      rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.9);

      for (let i = 0; i < count; i += 1) {
        const angle =
          (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = baseSpeed * (0.46 + Math.random() * 0.64);
        const color = palette[i % palette.length];

        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          px: rocket.x,
          py: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.15,
          age: 0,
          life: isKamuro ? 76 + Math.random() * 34 : 58 + Math.random() * 24,
          color,
          headColor,
          size: isKamuro ? 1.2 : 1.35,
          twinklePhase: Math.random() * Math.PI * 2,
          kind: rocket.kind,
        });
      }

      // Delicate inner pearl core ring
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        const speed = 0.75 + Math.random() * 0.28;
        sparksRef.current.push({
          x: rocket.x,
          y: rocket.y,
          px: rocket.x,
          py: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 36 + Math.random() * 14,
          color: dark ? "#fff8e8" : "#c98a1c",
          headColor,
          size: 1.0,
          twinklePhase: Math.random() * Math.PI * 2,
          kind: "kiku",
        });
      }
    };

    let autoTimer = 14;
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const rawDt = Math.min(32, now - lastTs);
      lastTs = now;
      const step = rawDt / 16.6667 / timeScaleRef.current;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dark = isDarkRef.current;

      // Soft transparent trail decay so canvas stays invisible over any backdrop
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.45, 0.16 * step)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over";

      autoTimer -= step;
      if (
        autoTimer <= 0 &&
        rocketsRef.current.length === 0 &&
        sparksRef.current.length < 24
      ) {
        const lanes = [0.5, 0.3, 0.7, 0.42, 0.62];
        const lane = lanes[paletteIdxRef.current % lanes.length];
        launchShell(
          lane,
          0.34 + Math.random() * 0.18,
          paletteIdxRef.current % 2 === 0 ? "kamuro" : "kiku"
        );
        autoTimer = 98 + Math.random() * 44;
      }

      // Step rising rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.x += r.vx * step;
        r.y += r.vy * step;
        r.vy += 0.088 * step;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let i = 1; i < r.trail.length; i += 1) {
            ctx.lineTo(r.trail[i].x, r.trail[i].y);
          }
          ctx.strokeStyle = dark
            ? "rgba(250, 228, 168, 0.55)"
            : "rgba(184, 126, 26, 0.48)";
          ctx.lineWidth = 1.1;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        ctx.fillStyle = dark ? "#fff8e8" : "#a66d10";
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

      // Step blooming hanabi embers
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
        const twinkle =
          progress > 0.45
            ? 0.65 + 0.35 * Math.sin(s.age * 0.55 + s.twinklePhase)
            : 1;
        const alpha = Math.max(0, (1 - Math.pow(progress, 1.65)) * twinkle);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * (dark ? 0.94 : 0.85);
        ctx.lineWidth = s.size * (1 - progress * 0.45);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = s.headColor;
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.arc(
          s.x,
          s.y,
          Math.max(0.45, s.size * 0.62 * (1 - progress * 0.5)),
          0,
          Math.PI * 2
        );
        ctx.fill();

        nextSparks.push(s);
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      // Reflect burst energy onto composer top specular edge & soft horizon aura
      rimEnergyRef.current = Math.max(0, rimEnergyRef.current - 0.022 * step);
      if (rimGlowRef.current) {
        rimGlowRef.current.style.opacity = String(
          (0.24 + rimEnergyRef.current * 0.76).toFixed(3)
        );
      }
      if (auraRef.current) {
        auraRef.current.style.opacity = String(
          (0.18 + rimEnergyRef.current * 0.46).toFixed(3)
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
    const xNorm = Math.min(
      0.86,
      Math.max(0.14, (e.clientX - rect.left) / rect.width)
    );
    const yNorm = Math.min(
      0.62,
      Math.max(0.2, (e.clientY - rect.top) / rect.height)
    );
    launchShell(xNorm, yNorm, Math.random() > 0.4 ? "kamuro" : "kiku");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    launchCelebration();
    setSent(true);
    window.setTimeout(() => {
      setSent(false);
    }, 1300);
  }

  return (
    <div className="relative flex w-[480px] max-w-full shrink-0 flex-col items-center select-none">
      {/* Open-air Hanabi canvas floating directly above the composer — zero box, zero border, zero text */}
      <div
        onClick={handleSkyClick}
        className="relative -mb-3 h-[176px] w-[540px] max-w-[115%] cursor-default"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      </div>

      {/* Pure, final-product floating App Composer — no wrapper card, no demo controls */}
      <div className="relative w-full">
        {/* Soft reflected champagne horizon aura kissing the top of the composer */}
        <div
          ref={auraRef}
          aria-hidden="true"
          style={{
            opacity: 0.24,
            background:
              "radial-gradient(ellipse 68% 100% at 50% 100%, oklch(0.84 0.14 82 / 0.55) 0%, transparent 72%)",
          }}
          className="pointer-events-none absolute inset-x-10 -top-6 h-10 blur-xl"
        />

        <form
          onSubmit={handleSubmit}
          className="relative overflow-hidden rounded-[22px] bg-[var(--color-bg-surface)] px-4 pb-3 pt-4 shadow-[var(--ring-control-hover)]"
        >
          {/* Reflected champagne specular glint along the top edge of the composer */}
          <div
            ref={rimGlowRef}
            aria-hidden="true"
            style={{
              opacity: 0.3,
              background:
                "linear-gradient(90deg, transparent 8%, rgba(246, 214, 134, 0.85) 50%, transparent 92%)",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
          />

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Message"
            placeholder="Ask anything…"
            spellCheck={false}
            className="w-full bg-transparent px-1 text-[0.9375rem] leading-[1.45] tracking-[-0.012em] text-[var(--color-text-primary)] !outline-none placeholder:text-[var(--color-text-muted)]"
          />

          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => launchShell(0.5, 0.38, "kamuro")}
                aria-label="Add attachment"
                className="craft-ghost hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full"
              >
                <Plus
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </button>
              <button
                type="button"
                onClick={() => launchShell(0.36, 0.42, "kiku")}
                aria-label="Attach file"
                className="craft-ghost hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full"
              >
                <Paperclip
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => launchShell(0.64, 0.42, "kiku")}
                aria-label="Voice input"
                className="craft-ghost hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full"
              >
                <Mic
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3.5 w-3.5"
                />
              </button>

              <button
                type="submit"
                aria-label={sent ? "Sent" : "Send message"}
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
                    className="h-4 w-4"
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
                    className="h-4 w-4"
                  />
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

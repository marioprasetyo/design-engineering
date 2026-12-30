"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import {
  MicrophoneIcon,
  PaperClipIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { ArrowUpIcon, CheckIcon } from "@heroicons/react/20/solid";
import { useStudioTimeScale } from "@/components/studio-context";

type HanabiKind = "kamuro" | "botan" | "senrin" | "ring" | "palm" | "message";
type SkyPhase =
  | "day_hold"
  | "sunset"
  | "celebration"
  | "sunrise"
  | "day_idle"
  | "night";

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  trail: { x: number; y: number }[];
  kind: HanabiKind;
  paletteIndex: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  headColor: string;
  size: number;
  drag: number;
  gravity: number;
  trail: { x: number; y: number }[];
  maxTrail: number;
  twinklePhase: number;
  twinkleStart: number;
  subBurst?: boolean;
  paletteIndex: number;
}

interface MessageSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  burnVx: number;
  burnVy: number;
  age: number;
  igniteFrame: number;
  burnFrames: number;
  fadeFrames: number;
  color: string;
  size: number;
  twinklePhase: number;
  crackleOffset: number;
  glint: boolean;
  prevX: number;
  prevY: number;
}

interface BurstFlash {
  x: number;
  y: number;
  age: number;
  life: number;
  radius: number;
  color: string;
}

// 6 vivid Japanese Hanabi Taikai jewel palettes (rich saturated festival colors against pure black)
const HANABI_PALETTES = [
  ["#ff4d79", "#ff2a6d", "#ff85a2", "#ffd166"], // Crimson Sakura & Rose
  ["#38e8ff", "#00b4ff", "#60a5fa", "#a8f5ff"], // Electric Cyan & Sapphire
  ["#2ef29b", "#00d68f", "#9ef01a", "#c8ffe5"], // Neon Jade & Lime Spark
  ["#c06bff", "#ff52d9", "#9d4edd", "#f2b8ff"], // Vivid Violet & Magenta
  ["#ffd13b", "#ff9e2c", "#ff6b35", "#fff2a8"], // Festival Gold & Amber
  ["#ff4d79", "#ffd13b", "#2ef29b", "#38e8ff"], // Goshiki (Multi-Color Starmine)
] as const;

const FLASH_RGBS = [
  "255, 77, 121",
  "56, 232, 255",
  "46, 242, 155",
  "192, 107, 255",
  "255, 209, 59",
  "255, 130, 190",
] as const;

const MESSAGE_EMBER_COLORS = [
  "#fff9e6",
  "#ffe28a",
  "#ffd15c",
  "#fff2c2",
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Pre-render a 64x64 optical inverse-square light sprite for a given hex color.
 * `tight = true` produces a razor-crisp pinpoint spark sprite for legible Moji-Hanabi lettering.
 */
function createGlowSprite(hex: string, tight = false): HTMLCanvasElement {
  const size = 64;
  const half = size / 2;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  const [r, g, b] = hexToRgb(hex);
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (tight) {
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.24, "rgba(255, 252, 240, 0.96)");
    grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.72)`);
    grad.addColorStop(0.68, `rgba(${r}, ${g}, ${b}, 0.12)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  } else {
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.14, "rgba(255, 255, 252, 0.94)");
    grad.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.72)`);
    grad.addColorStop(0.56, `rgba(${r}, ${g}, ${b}, 0.18)`);
    grad.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, 0.04)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return off;
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number
) {
  const chars = Array.from(text);
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW =
    widths.reduce((acc, w) => acc + w, 0) +
    Math.max(0, chars.length - 1) * trackingPx;
  let cursor = centerX - totalW / 2;
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + trackingPx;
  }
}

const KIND_SEQUENCE: Exclude<HanabiKind, "message">[] = [
  "kamuro",
  "ring",
  "senrin",
  "botan",
  "palm",
];

// Deterministic pinpoint night-sky stars (upper sky only)
const NIGHT_STARS: readonly [number, number, number, number][] = [
  [0.08, 0.14, 0.85, 0.4],
  [0.15, 0.28, 0.7, 1.8],
  [0.21, 0.1, 1.0, 2.7],
  [0.3, 0.21, 0.75, 0.9],
  [0.38, 0.08, 0.9, 4.1],
  [0.45, 0.16, 0.65, 3.2],
  [0.57, 0.11, 0.95, 1.3],
  [0.64, 0.22, 0.75, 5.0],
  [0.73, 0.09, 1.05, 2.1],
  [0.8, 0.2, 0.8, 3.7],
  [0.87, 0.13, 0.9, 0.6],
  [0.93, 0.26, 0.7, 4.5],
  [0.12, 0.36, 0.65, 2.9],
  [0.89, 0.35, 0.7, 1.5],
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

function lerpRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function sampleStops(
  stops: readonly (readonly [number, readonly [number, number, number]])[],
  t: number
): [number, number, number] {
  const clamped = clamp01(t);
  for (let i = 1; i < stops.length; i += 1) {
    const [t0, c0] = stops[i - 1];
    const [t1, c1] = stops[i];
    if (clamped <= t1) {
      const local = t1 === t0 ? 1 : (clamped - t0) / (t1 - t0);
      return lerpRgb(c0, c1, local);
    }
  }
  const last = stops[stops.length - 1][1];
  return [last[0], last[1], last[2]];
}

// Clean monochrome-to-warm-ivory solar palette (zero orange sky wash)
const SUN_DISC_STOPS = [
  [0.0, [246, 232, 190]],
  [0.5, [248, 238, 206]],
  [1.0, [242, 224, 178]],
] as const;

const DAY_HOLD_MS = 700;
const SUNSET_DURATION_MS = 2050;
const CELEBRATION_DURATION_MS = 9500;
const SUNRISE_DURATION_MS = 2100;

interface ShowCue {
  atMs: number;
  x: number;
  y: number;
  kind: HanabiKind;
}

// Declarative 9.5s 00:00 Starmine Barrage → Grand Finale "Happy New Year 2027"
// Driven directly from the main animation clock so slow-mo (0.25x) and frame capture stay 100% locked!
const NEW_YEAR_SHOW_CUES: readonly ShowCue[] = [
  // Wave 1 (0.00s–0.28s): 7 rockets climbing together across the sky
  { atMs: 0, x: 0.1, y: 0.34, kind: "kamuro" },
  { atMs: 40, x: 0.9, y: 0.3, kind: "kamuro" },
  { atMs: 85, x: 0.24, y: 0.22, kind: "ring" },
  { atMs: 125, x: 0.76, y: 0.24, kind: "botan" },
  { atMs: 175, x: 0.38, y: 0.42, kind: "palm" },
  { atMs: 215, x: 0.62, y: 0.4, kind: "senrin" },
  { atMs: 270, x: 0.5, y: 0.2, kind: "botan" },

  // Wave 2 (0.95s–1.30s): Overlapping vibrant Starmine volley
  { atMs: 950, x: 0.08, y: 0.46, kind: "senrin" },
  { atMs: 1005, x: 0.92, y: 0.44, kind: "senrin" },
  { atMs: 1070, x: 0.2, y: 0.16, kind: "palm" },
  { atMs: 1130, x: 0.8, y: 0.18, kind: "ring" },
  { atMs: 1210, x: 0.36, y: 0.3, kind: "kamuro" },
  { atMs: 1275, x: 0.64, y: 0.28, kind: "botan" },

  // Wave 3 (2.05s–2.50s): Synchronized midnight crossing barrage
  { atMs: 2050, x: 0.14, y: 0.24, kind: "ring" },
  { atMs: 2100, x: 0.86, y: 0.24, kind: "ring" },
  { atMs: 2175, x: 0.3, y: 0.42, kind: "senrin" },
  { atMs: 2230, x: 0.7, y: 0.4, kind: "senrin" },
  { atMs: 2310, x: 0.5, y: 0.22, kind: "kamuro" },
  { atMs: 2410, x: 0.06, y: 0.38, kind: "palm" },
  { atMs: 2470, x: 0.94, y: 0.36, kind: "palm" },

  // Wave 4 (3.25s–3.72s): Jewel sweep left → center → right
  { atMs: 3250, x: 0.12, y: 0.32, kind: "botan" },
  { atMs: 3320, x: 0.28, y: 0.2, kind: "kamuro" },
  { atMs: 3395, x: 0.5, y: 0.28, kind: "ring" },
  { atMs: 3470, x: 0.72, y: 0.2, kind: "kamuro" },
  { atMs: 3545, x: 0.88, y: 0.32, kind: "botan" },
  { atMs: 3640, x: 0.18, y: 0.46, kind: "senrin" },
  { atMs: 3700, x: 0.82, y: 0.46, kind: "senrin" },

  // Wave 5 (4.35s–4.56s): Pre-finale golden & neon curtain lift
  { atMs: 4350, x: 0.1, y: 0.24, kind: "palm" },
  { atMs: 4410, x: 0.9, y: 0.24, kind: "palm" },
  { atMs: 4490, x: 0.24, y: 0.38, kind: "botan" },
  { atMs: 4550, x: 0.76, y: 0.38, kind: "ring" },

  // GRAND FINALE (5.25s–9.50s): Ballistic Moji-Hanabi "Happy New Year 2027" + dual framing volleys
  { atMs: 5250, x: 0.5, y: 0.34, kind: "message" },
  { atMs: 5310, x: 0.1, y: 0.3, kind: "kamuro" },
  { atMs: 5370, x: 0.9, y: 0.3, kind: "kamuro" },
  { atMs: 6450, x: 0.14, y: 0.44, kind: "senrin" },
  { atMs: 6520, x: 0.86, y: 0.44, kind: "senrin" },
  { atMs: 7200, x: 0.08, y: 0.24, kind: "ring" },
  { atMs: 7260, x: 0.92, y: 0.24, kind: "ring" },
];

declare global {
  interface Window {
    __STUDIO_MANUAL_CLOCK?: boolean;
    __stepStudioFrame?: (dtMs: number) => void;
    __resetStudioScene?: (startDark: boolean) => void;
  }
}

/**
 * Sample crisp, unmistakable typography onto an offscreen canvas so every letter
 * of "Happy New Year" and "2027" stays razor-sharp when lit by pinpoint Hanabi sparks.
 */
function sampleMessagePoints(
  centerX: number,
  centerY: number,
  maxWidth: number
): { x: number; y: number }[] {
  const off = document.createElement("canvas");
  const w = Math.min(500, Math.max(300, Math.round(maxWidth)));
  const h = 118;
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");
  if (!octx) return [];

  octx.clearRect(0, 0, w, h);
  octx.fillStyle = "#ffffff";
  octx.textBaseline = "middle";

  const scale = w / 440;
  const line1Size = Math.round(30 * scale);
  const line2Size = Math.round(46 * scale);

  // Semibold/bold strokes with clean tracking keep every stem intact at 2.5px sampling
  octx.font = `600 ${line1Size}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
  drawSpacedText(octx, "Happy New Year", w / 2, h * 0.29, 1.8 * scale);

  octx.font = `700 ${line2Size}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
  drawSpacedText(octx, "2027", w / 2, h * 0.72, 3.6 * scale);

  const img = octx.getImageData(0, 0, w, h).data;
  const points: { x: number; y: number }[] = [];
  const step = 2.5;

  for (let y = 0; y < h; y += step) {
    const iy = Math.round(y);
    if (iy >= h) continue;
    for (let x = 0; x < w; x += step) {
      const ix = Math.round(x);
      if (ix >= w) continue;
      const alpha = img[(iy * w + ix) * 4 + 3];
      if (alpha > 135) {
        points.push({
          x: centerX - w / 2 + x + (Math.random() - 0.5) * 0.45,
          y: centerY - h / 2 + y + (Math.random() - 0.5) * 0.45,
        });
      }
    }
  }
  return points;
}

export default function HanabiComposerExperiment() {
  const { timeScale } = useStudioTimeScale();
  const timeScaleRef = useRef(timeScale);
  timeScaleRef.current = timeScale;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const composerWrapRef = useRef<HTMLDivElement>(null);
  const rimGlowRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const innerGlowRef = useRef<HTMLDivElement>(null);

  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const messageSparksRef = useRef<MessageSpark[]>([]);
  const flashesRef = useRef<BurstFlash[]>([]);
  const rimEnergyRef = useRef(0);
  const glowRgbRef = useRef<[number, number, number]>([248, 212, 132]);
  const targetGlowRgbRef = useRef<[number, number, number]>([248, 212, 132]);
  const seqIdxRef = useRef(0);
  const showActiveRef = useRef(false);
  const showElapsedMsRef = useRef(0);
  const showCueIdxRef = useRef(0);
  const pendingCuesRef = useRef<ShowCue[]>([]);

  // Full-stage sky timeline refs (60fps zero-rerender)
  const siteIsDarkRef = useRef(false);
  const internalThemeSwitchRef = useRef(false);
  const autoDarkAppliedRef = useRef(false);
  const themeGlideTimerRef = useRef<number | null>(null);
  const skyPhaseRef = useRef<SkyPhase>("night");
  const phaseElapsedRef = useRef(0);
  const sunsetProgressRef = useRef(1); // 0 = daylight, 1 = full night
  const sunDirectionRef = useRef<"set" | "rise">("set");
  const composerBoundsRef = useRef({
    horizonY: 220,
    leftX: 280,
    rightX: 760,
  });

  const [isNight, setIsNight] = useState(false);
  const [prompt, setPrompt] = useState("Happy New Year 2027");
  const [sent, setSent] = useState(false);
  const [recoil, setRecoil] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const clearScheduled = useCallback(() => {
    showActiveRef.current = false;
    showElapsedMsRef.current = 0;
    showCueIdxRef.current = 0;
    pendingCuesRef.current = [];
  }, []);

  const scheduleCue = useCallback(
    (x: number, y: number, delayMs: number, kind?: HanabiKind) => {
      const idx = seqIdxRef.current + pendingCuesRef.current.length;
      pendingCuesRef.current.push({
        atMs: delayMs,
        x,
        y,
        kind: kind ?? KIND_SEQUENCE[idx % KIND_SEQUENCE.length],
      });
    },
    []
  );

  // Smoothly transition the whole site between Light and Dark during automatic sunset/sunrise
  const setAutoSiteTheme = useCallback((nextDark: boolean) => {
    const root = document.documentElement;
    if (root.classList.contains("dark") === nextDark) return;

    internalThemeSwitchRef.current = true;
    autoDarkAppliedRef.current = nextDark;
    root.classList.add("theme-glide");
    root.classList.toggle("dark", nextDark);

    if (themeGlideTimerRef.current !== null) {
      window.clearTimeout(themeGlideTimerRef.current);
    }
    themeGlideTimerRef.current = window.setTimeout(() => {
      internalThemeSwitchRef.current = true;
      root.classList.remove("theme-glide");
      themeGlideTimerRef.current = null;
      queueMicrotask(() => {
        internalThemeSwitchRef.current = false;
      });
    }, 760);

    // Release observer guard on next microtask after MutationObserver batch
    queueMicrotask(() => {
      internalThemeSwitchRef.current = false;
    });
  }, []);

  const launchShell = useCallback(
    (xNorm: number, targetYNorm: number, explicitKind?: HanabiKind) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const idx = seqIdxRef.current;
      seqIdxRef.current += 1;

      const kind = explicitKind ?? KIND_SEQUENCE[idx % KIND_SEQUENCE.length];
      const paletteIndex = idx % HANABI_PALETTES.length;

      const { horizonY, leftX, rightX } = composerBoundsRef.current;
      const launchSpan = Math.max(140, rightX - leftX);
      const startX =
        kind === "message"
          ? w * 0.5
          : leftX + launchSpan * (0.04 + xNorm * 0.92);
      const startY = Math.max(80, horizonY + 8);

      const targetX =
        kind === "message" ? w * 0.5 : w * (0.07 + xNorm * 0.86);
      const msgY = Math.max(74, horizonY - 84);
      const minTargetY = Math.max(58, msgY - 26);
      const maxTargetY = Math.max(76, msgY + 22);
      const targetY =
        kind === "message"
          ? msgY
          : lerp(minTargetY, maxTargetY, clamp01(targetYNorm));

      const travel = Math.max(56, startY - targetY);
      const vy = -Math.sqrt(2 * 0.095 * travel) - 0.85;
      const flightFrames = Math.max(16, Math.abs(vy) / 0.095);
      const vx = (targetX - startX) / flightFrames;

      rocketsRef.current.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY,
        trail: [{ x: startX, y: startY }],
        kind,
        paletteIndex,
      });
    },
    []
  );

  // Seamless 5-wave 00:00 Starmine Barrage → Luminous Grand Finale "Happy New Year 2027"
  const launchNewYearShow = useCallback(() => {
    if (reducedMotion) return;
    clearScheduled();
    showActiveRef.current = true;
    showElapsedMsRef.current = 0;
    showCueIdxRef.current = 0;
  }, [clearScheduled, reducedMotion]);

  // Sync with site theme:
  // - Dark mode: opens directly at night and runs the Happy New Year 2027 Hanabi show
  // - Light mode: runs automatic Matahari Terbenam (Light → Dark) → Hanabi "Happy New Year 2027" → Matahari Terbit (Dark → Light)
  useEffect(() => {
    const root = document.documentElement;

    const resetForTheme = (dark: boolean) => {
      clearScheduled();
      rocketsRef.current = [];
      sparksRef.current = [];
      messageSparksRef.current = [];
      flashesRef.current = [];
      rimEnergyRef.current = 0;

      if (dark) {
        skyPhaseRef.current = "night";
        phaseElapsedRef.current = 0;
        sunsetProgressRef.current = 1;
        setIsNight(true);
        if (!window.__STUDIO_MANUAL_CLOCK) {
          launchNewYearShow();
        }
      } else {
        skyPhaseRef.current = "day_hold";
        phaseElapsedRef.current = 0;
        sunsetProgressRef.current = 0;
        sunDirectionRef.current = "set";
        setIsNight(false);
      }
    };

    window.__resetStudioScene = (startDark: boolean) => {
      internalThemeSwitchRef.current = true;
      siteIsDarkRef.current = startDark;
      autoDarkAppliedRef.current = false;
      root.classList.toggle("dark", startDark);
      resetForTheme(startDark);
      queueMicrotask(() => {
        internalThemeSwitchRef.current = false;
      });
    };

    const initialDark = root.classList.contains("dark");
    siteIsDarkRef.current = initialDark;
    resetForTheme(initialDark);

    const obs = new MutationObserver(() => {
      // Ignore our own automatic sunset/sunrise site-wide theme flips and glide class cleanup
      if (internalThemeSwitchRef.current) return;

      const dark = root.classList.contains("dark");
      const expectedDark = siteIsDarkRef.current || autoDarkAppliedRef.current;
      if (dark !== expectedDark) {
        siteIsDarkRef.current = dark;
        autoDarkAppliedRef.current = false;
        resetForTheme(dark);
      }
    });
    obs.observe(root, { attributes: true, attributeFilter: ["class"] });

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    return () => {
      delete window.__resetStudioScene;
      obs.disconnect();
      mq.removeEventListener("change", syncMotion);
      clearScheduled();
      if (themeGlideTimerRef.current !== null) {
        window.clearTimeout(themeGlideTimerRef.current);
      }
      root.classList.remove("theme-glide");
      // If user navigated away mid-night after an auto-sunset from Light mode, restore Light mode cleanly
      if (autoDarkAppliedRef.current && !siteIsDarkRef.current) {
        root.classList.remove("dark");
        autoDarkAppliedRef.current = false;
      }
    };
  }, [clearScheduled, launchNewYearShow]);

  // Crystal-clear 60fps full-stage Retina canvas:
  // Sunset → Midnight Hanabi + "Happy New Year 2027" → Sunrise (zero ghost trails via clearRect)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const measureLayout = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const comp = composerWrapRef.current;
      if (comp) {
        const compRect = comp.getBoundingClientRect();
        composerBoundsRef.current = {
          horizonY: Math.max(96, compRect.top - rect.top),
          leftX: compRect.left - rect.left,
          rightX: compRect.right - rect.left,
        };
      } else {
        composerBoundsRef.current = {
          horizonY: rect.height * 0.42,
          leftX: rect.width * 0.26,
          rightX: rect.width * 0.74,
        };
      }
    };
    measureLayout();

    const ro = new ResizeObserver(measureLayout);
    ro.observe(canvas);
    if (composerWrapRef.current) ro.observe(composerWrapRef.current);

    // Pre-build inverse-square optical glow sprite cache (wide for fireworks, tight pinpoint for sharp text)
    const spriteCache = new Map<string, HTMLCanvasElement>();
    const getSprite = (hex: string, tight = false) => {
      const key = tight ? `${hex}:tight` : hex;
      let sp = spriteCache.get(key);
      if (!sp) {
        sp = createGlowSprite(hex, tight);
        spriteCache.set(key, sp);
      }
      return sp;
    };
    const rocketSprite = getSprite("#ffd978");
    const amberBurnoutSprite = getSprite("#ffae42", true);

    if (reducedMotion) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const { horizonY } = composerBoundsRef.current;
      ctx.clearRect(0, 0, w, h);
      if (siteIsDarkRef.current) {
        ctx.fillStyle = "rgba(248, 224, 158, 0.85)";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = '600 26px "Inter", sans-serif';
        ctx.fillText("Happy New Year 2027", w / 2, horizonY * 0.5);
      }
      return () => ro.disconnect();
    }

    const spawnMiniCluster = (x: number, y: number, paletteIndex: number) => {
      const palette = HANABI_PALETTES[paletteIndex % HANABI_PALETTES.length];
      const count = 14;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const speed = 0.9 + Math.random() * 0.58;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 34 + Math.random() * 14,
          color: palette[i % palette.length],
          headColor: "#fffaf0",
          size: 1.1,
          drag: 0.942,
          gravity: 0.02,
          trail: [{ x, y }],
          maxTrail: 5,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleStart: 0.35,
          paletteIndex,
        });
      }
    };

    const burstMessage = (x: number, y: number) => {
      const w = canvas.clientWidth;
      const pts = sampleMessagePoints(x, y, Math.min(430, w * 0.78));
      rimEnergyRef.current = 1;
      targetGlowRgbRef.current = [255, 216, 120];
      // Initial shell burst pop flash
      flashesRef.current.push({
        x,
        y,
        age: 0,
        life: 16,
        radius: 120,
        color: "255, 224, 150",
      });

      // Small ballistic burst dust ring at detonation center
      for (let i = 0; i < 18; i += 1) {
        const a = (i / 18) * Math.PI * 2;
        const s = 1.6 + Math.random() * 0.7;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          age: 0,
          life: 20 + Math.random() * 8,
          color: "#ffd86b",
          headColor: "#fffaf0",
          size: 0.95,
          drag: 0.92,
          gravity: 0.015,
          trail: [{ x, y }],
          maxTrail: 4,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleStart: 0.3,
          paletteIndex: 4,
        });
      }

      // Authentic Moji-Hanabi ballistic physics:
      // 1) Pellets shoot radially outward from (x, y) under real air drag (d = 0.84) nearly dark (unlit)
      // 2) An inside-out pyrotechnic fuse wave ignites all stars ("menyala!") right as they reach the letters
      // 3) Each star burns with photorealistic inverse-square bloom + delicate crackle & staggered organic burnout
      const drag = 0.84;
      const baseIgnite = 18;
      const sumFactor = (1 - Math.pow(drag, baseIgnite)) / (1 - drag);

      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i];
        const ox = x + (Math.random() - 0.5) * 5;
        const oy = y + (Math.random() - 0.5) * 5;
        const dx = pt.x - ox;
        const dy = pt.y - oy;
        const dist = Math.hypot(dx, dy) || 1;

        // Subtle radial ignition wave (~0 to 7 frames from center outward, like a real shell fuse)
        const radialDelay = Math.min(7, dist * 0.032) + Math.random() * 2.2;
        const starIgnite = baseIgnite + radialDelay;

        messageSparksRef.current.push({
          x: ox,
          y: oy,
          prevX: ox,
          prevY: oy,
          vx: dx / sumFactor,
          vy: dy / sumFactor,
          // Whisper-gentle real-air outward expansion & downward drift once lit
          burnVx: (dx / dist) * (0.022 + Math.random() * 0.014),
          burnVy: (dy / dist) * (0.014 + Math.random() * 0.01) + 0.012,
          age: 0,
          igniteFrame: starIgnite,
          // Tight uniform champagne-gold pinpoint stars keep every letterform sharp and legible
          burnFrames: 124 + Math.random() * 34,
          fadeFrames: 42 + Math.random() * 24,
          color: MESSAGE_EMBER_COLORS[i % MESSAGE_EMBER_COLORS.length],
          size: 0.92 + Math.random() * 0.35,
          twinklePhase: Math.random() * Math.PI * 2,
          crackleOffset: Math.random() * 10,
          glint: i % 16 === 0,
        });
      }
    };

    const burst = (rocket: Rocket) => {
      if (rocket.kind === "message") {
        burstMessage(rocket.x, rocket.y);
        return;
      }

      const palette =
        HANABI_PALETTES[rocket.paletteIndex % HANABI_PALETTES.length];
      const contrastPalette =
        HANABI_PALETTES[(rocket.paletteIndex + 2) % HANABI_PALETTES.length];
      const headColor = palette[0];

      rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.95);
      const flashStr = FLASH_RGBS[rocket.paletteIndex % FLASH_RGBS.length];
      const parts = flashStr.split(",").map((v) => Number(v.trim()));
      if (parts.length === 3) {
        targetGlowRgbRef.current = [parts[0], parts[1], parts[2]];
      }
      flashesRef.current.push({
        x: rocket.x,
        y: rocket.y,
        age: 0,
        life: 14,
        radius: rocket.kind === "kamuro" || rocket.kind === "palm" ? 88 : 70,
        color: flashStr,
      });

      if (rocket.kind === "kamuro") {
        // 1. Kamuro (Weeping Willow): long graceful drooping silk arcs
        const count = 44;
        for (let i = 0; i < count; i += 1) {
          const angle =
            (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
          const speed = 1.4 + Math.random() * 1.15;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.2,
            age: 0,
            life: 70 + Math.random() * 24,
            color: palette[i % palette.length],
            headColor,
            size: 1.2,
            drag: 0.965,
            gravity: 0.036,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 12,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.42,
            paletteIndex: rocket.paletteIndex,
          });
        }
      } else if (rocket.kind === "ring") {
        // 2. Saturn Ring: crisp tilted 3D elliptical ring + pearl pistil core
        const tilt = (Math.random() - 0.5) * 0.72;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        const count = 36;
        for (let i = 0; i < count; i += 1) {
          const theta = (i / count) * Math.PI * 2;
          const rx = Math.cos(theta) * 2.2;
          const ry = Math.sin(theta) * 0.9;
          const vx = rx * cosT - ry * sinT;
          const vy = rx * sinT + ry * cosT;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx,
            vy,
            age: 0,
            life: 52 + Math.random() * 14,
            color: palette[i % 2],
            headColor,
            size: 1.38,
            drag: 0.952,
            gravity: 0.016,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 7,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.5,
            paletteIndex: rocket.paletteIndex,
          });
        }
        for (let i = 0; i < 14; i += 1) {
          const a = (i / 14) * Math.PI * 2;
          const s = 0.78 + Math.random() * 0.25;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            age: 0,
            life: 40 + Math.random() * 10,
            color: contrastPalette[i % 2],
            headColor: contrastPalette[0],
            size: 1.25,
            drag: 0.945,
            gravity: 0.016,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 5,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.45,
            paletteIndex: rocket.paletteIndex,
          });
        }
      } else if (rocket.kind === "senrin") {
        // 3. Senrin (Thousand Flowers): 6 carriers sub-bursting into micro-bouquets
        const carriers = 6;
        for (let i = 0; i < carriers; i += 1) {
          const angle = (i / carriers) * Math.PI * 2 + Math.random() * 0.35;
          const speed = 1.75 + Math.random() * 0.6;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.16,
            age: 0,
            life: 18 + Math.random() * 7,
            color: palette[0],
            headColor,
            size: 1.3,
            drag: 0.96,
            gravity: 0.02,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 6,
            twinklePhase: 0,
            twinkleStart: 1,
            subBurst: true,
            paletteIndex: (rocket.paletteIndex + i) % HANABI_PALETTES.length,
          });
        }
      } else if (rocket.kind === "palm") {
        // 4. Golden Palm: 11 heavy arching luminous fronds
        const fronds = 11;
        for (let i = 0; i < fronds; i += 1) {
          const angle =
            (i / fronds) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
          const speed = 2.1 + Math.random() * 0.55;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.28,
            age: 0,
            life: 62 + Math.random() * 16,
            color: palette[i % 2],
            headColor,
            size: 1.78,
            drag: 0.958,
            gravity: 0.044,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 14,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.55,
            paletteIndex: rocket.paletteIndex,
          });
        }
      } else {
        // 5. Botan (Peony): crisp double-layer spherical starlight bloom
        const outer = 34;
        for (let i = 0; i < outer; i += 1) {
          const angle = (i / outer) * Math.PI * 2 + (Math.random() - 0.5) * 0.1;
          const speed = 2.0 + Math.random() * 0.28;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            life: 48 + Math.random() * 14,
            color: palette[1],
            headColor,
            size: 1.48,
            drag: 0.946,
            gravity: 0.022,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 6,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.35,
            paletteIndex: rocket.paletteIndex,
          });
        }
        const inner = 16;
        for (let i = 0; i < inner; i += 1) {
          const angle = (i / inner) * Math.PI * 2;
          const speed = 1.08 + Math.random() * 0.2;
          sparksRef.current.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            life: 42 + Math.random() * 12,
            color: contrastPalette[i % 2],
            headColor: contrastPalette[0],
            size: 1.3,
            drag: 0.946,
            gravity: 0.02,
            trail: [{ x: rocket.x, y: rocket.y }],
            maxTrail: 5,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleStart: 0.3,
            paletteIndex: rocket.paletteIndex,
          });
        }
      }
    };

    let autoTimer = 95;
    let rafId = 0;
    let lastTs = performance.now();
    let clockSec = 0;

    const advanceAndRender = (dtScaled: number) => {
      const step = dtScaled / 16.6667;
      clockSec += dtScaled / 1000;

      // Advance declarative 5-wave 00:00 show cues in lockstep with animation clock
      if (showActiveRef.current) {
        while (
          showCueIdxRef.current < NEW_YEAR_SHOW_CUES.length &&
          showElapsedMsRef.current >= NEW_YEAR_SHOW_CUES[showCueIdxRef.current].atMs
        ) {
          const cue = NEW_YEAR_SHOW_CUES[showCueIdxRef.current];
          launchShell(cue.x, cue.y, cue.kind);
          showCueIdxRef.current += 1;
        }
        showElapsedMsRef.current += dtScaled;
        if (showCueIdxRef.current >= NEW_YEAR_SHOW_CUES.length) {
          showActiveRef.current = false;
        }
      }

      // Advance any pending ambient mini-salvo cues
      if (pendingCuesRef.current.length > 0) {
        const remaining: ShowCue[] = [];
        for (const c of pendingCuesRef.current) {
          c.atMs -= dtScaled;
          if (c.atMs <= 0) {
            launchShell(c.x, c.y, c.kind);
          } else {
            remaining.push(c);
          }
        }
        pendingCuesRef.current = remaining;
      }

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const { horizonY, leftX, rightX } = composerBoundsRef.current;

      // Advance Light-mode New Year's story: Daylight → Sunset → Hanabi "Happy New Year 2027" → Sunrise → Daylight
      if (!siteIsDarkRef.current) {
        if (skyPhaseRef.current === "day_hold") {
          phaseElapsedRef.current += dtScaled;
          if (phaseElapsedRef.current >= DAY_HOLD_MS) {
            skyPhaseRef.current = "sunset";
            phaseElapsedRef.current = 0;
            sunDirectionRef.current = "set";
          }
        } else if (skyPhaseRef.current === "sunset") {
          const prev = sunsetProgressRef.current;
          const next = Math.min(1, prev + dtScaled / SUNSET_DURATION_MS);
          sunsetProgressRef.current = next;

          // Flip both composer and entire site smoothly to Dark mode as sun sets into right horizon
          if (prev < 0.64 && next >= 0.64) {
            setIsNight(true);
            setAutoSiteTheme(true);
          }

          if (next >= 1) {
            skyPhaseRef.current = "celebration";
            phaseElapsedRef.current = 0;
            launchNewYearShow();
          }
        } else if (skyPhaseRef.current === "celebration") {
          phaseElapsedRef.current += dtScaled;
          const quiet =
            rocketsRef.current.length === 0 &&
            sparksRef.current.length === 0 &&
            messageSparksRef.current.length === 0;
          // Transition gracefully to New Year's morning sunrise once Happy New Year 2027 finishes
          if (
            (phaseElapsedRef.current >= CELEBRATION_DURATION_MS && quiet) ||
            phaseElapsedRef.current >= CELEBRATION_DURATION_MS + 1400
          ) {
            skyPhaseRef.current = "sunrise";
            phaseElapsedRef.current = 0;
            sunDirectionRef.current = "rise";
          }
        } else if (skyPhaseRef.current === "sunrise") {
          const prev = sunsetProgressRef.current;
          const next = Math.max(0, prev - dtScaled / SUNRISE_DURATION_MS);
          sunsetProgressRef.current = next;

          // Smoothly restore both composer and entire site back to Light mode as morning sun rises from East (left)
          if (prev > 0.5 && next <= 0.5) {
            setIsNight(false);
            setAutoSiteTheme(false);
          }

          if (next <= 0) {
            skyPhaseRef.current = "day_idle";
            phaseElapsedRef.current = 0;
          }
        }
      }

      const p = siteIsDarkRef.current ? 1 : sunsetProgressRef.current;

      // 1. Full clean wipe every frame (mathematically eliminates 8-bit alpha ghosting forever)
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);

      // 2. Clean Light → Black → Light canvas transition (zero orange wash, zero horizon seam)
      let activeSunNormX: number | null = null;
      let activeSunPresence = 0;

      if (!siteIsDarkRef.current) {
        const darkAlpha =
          skyPhaseRef.current === "sunset"
            ? easeInOutCubic(clamp01((p - 0.22) / 0.76))
            : skyPhaseRef.current === "sunrise"
              ? 1 - easeInOutCubic(clamp01(1 - p))
              : easeInOutCubic(clamp01(p));
        if (darkAlpha > 0.003) {
          ctx.fillStyle = `rgba(20, 19, 18, ${darkAlpha.toFixed(4)})`;
          ctx.fillRect(0, 0, w, h);
        }

        // 3. Real East → West celestial mechanics along the composer dome arc:
        //    - Sunset ("Matahari Terbenam"): rises Left (East) → arches over center → sets behind Right (West) edge
        //    - Sunrise ("Matahari Terbit"): rises AGAIN from Left (East) → climbs into crisp morning sky → fades out (ilang)
        if (
          (skyPhaseRef.current === "sunset" ||
            skyPhaseRef.current === "sunrise") &&
          p > 0.004 &&
          p < 0.96
        ) {
          const centerX = (leftX + rightX) * 0.5;
          const halfW = (rightX - leftX) * 0.5;
          const rx = Math.max(90, halfW - 46);
          const ry = Math.min(rx * 0.62, Math.max(84, horizonY - 52));

          let theta: number;
          let sunVisibility: number;

          if (skyPhaseRef.current === "sunset") {
            const t = easeInOutCubic(clamp01(p / 0.94));
            theta = Math.PI * (1 - t);
            const edgeSin = Math.sin(clamp01(p / 0.96) * Math.PI);
            sunVisibility = Math.pow(Math.max(0, edgeSin), 0.36);
          } else {
            const riseProgress = clamp01(1 - p);
            const tRise = easeInOutCubic(clamp01(riseProgress / 0.94));
            theta = Math.PI - tRise * (Math.PI * 0.46);
            const riseFadeIn = clamp01(riseProgress / 0.14);
            const morningFadeOut = 1 - clamp01((riseProgress - 0.66) / 0.34);
            sunVisibility = riseFadeIn * morningFadeOut;
          }

          const sunX = centerX + Math.cos(theta) * rx;
          const sunY = horizonY + 32 - Math.sin(theta) * ry;
          const sunRadius = lerp(19, 21.5, Math.sin(theta));
          const discRgb = sampleStops(SUN_DISC_STOPS, p);

          activeSunNormX = clamp01((sunX - leftX) / Math.max(1, rightX - leftX));
          activeSunPresence = sunVisibility;

          if (sunVisibility > 0.01) {
            // Two-tier optical solar bloom (soft outer atmospheric scatter + tight luminous corona)
            const corona = ctx.createRadialGradient(
              sunX,
              sunY,
              sunRadius * 0.35,
              sunX,
              sunY,
              sunRadius * 4.2
            );
            corona.addColorStop(
              0,
              `rgba(255, 250, 232, ${(0.42 * sunVisibility).toFixed(3)})`
            );
            corona.addColorStop(
              0.35,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, ${(0.18 * sunVisibility).toFixed(3)})`
            );
            corona.addColorStop(
              1,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, 0)`
            );
            ctx.fillStyle = corona;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunRadius * 4.2, 0, Math.PI * 2);
            ctx.fill();

            // Full unclipped solar disc — physically occluded by the z-10 opaque composer card
            const discGrad = ctx.createRadialGradient(
              sunX,
              sunY - sunRadius * 0.16,
              sunRadius * 0.08,
              sunX,
              sunY,
              sunRadius
            );
            discGrad.addColorStop(
              0,
              `rgba(255, 255, 252, ${(0.98 * sunVisibility).toFixed(3)})`
            );
            discGrad.addColorStop(
              0.72,
              `rgba(255, 246, 216, ${(0.94 * sunVisibility).toFixed(3)})`
            );
            discGrad.addColorStop(
              1,
              `rgba(238, 220, 174, ${(0.76 * sunVisibility).toFixed(3)})`
            );
            ctx.fillStyle = discGrad;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 4. Subtle distant stars during night
      const starAlpha = clamp01((p - 0.76) / 0.24);
      if (starAlpha > 0.01) {
        for (const [sx, sy, sr, phase] of NIGHT_STARS) {
          const twinkle = 0.55 + 0.45 * Math.sin(clockSec * 1.4 + phase);
          ctx.fillStyle = `rgba(250, 243, 224, ${(starAlpha * twinkle * 0.34).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(w * sx, h * sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Japanese Hanabi rockets, sparks & spark-written "Happy New Year 2027"
      ctx.globalCompositeOperation = "lighter";

      // Ambient dark-mode Hanabi rhythm: festive multi-shell mini-salvos (2-3 rising together)
      if (
        siteIsDarkRef.current &&
        skyPhaseRef.current === "night" &&
        !showActiveRef.current
      ) {
        autoTimer -= step;
        if (
          autoTimer <= 0 &&
          rocketsRef.current.length <= 1 &&
          sparksRef.current.length < 48 &&
          messageSparksRef.current.length === 0
        ) {
          const baseIdx = seqIdxRef.current;
          const leftLane = 0.1 + ((baseIdx * 0.17) % 0.28);
          const rightLane = 0.62 + ((baseIdx * 0.21) % 0.28);
          launchShell(leftLane, 0.2 + Math.random() * 0.28);
          scheduleCue(rightLane, 0.18 + Math.random() * 0.28, 90);
          if (baseIdx % 2 === 0) {
            scheduleCue(
              0.42 + Math.random() * 0.16,
              0.16 + Math.random() * 0.22,
              180
            );
          }
          autoTimer = 95 + Math.random() * 28;
        }
      }

      // Draw brief radiant detonation flashes in the night sky
      const nextFlashes: BurstFlash[] = [];
      for (const f of flashesRef.current) {
        f.age += step;
        if (f.age >= f.life) continue;
        const t = f.age / f.life;
        const alpha = (1 - t) * (1 - t) * 0.34;
        const r = f.radius * (0.45 + 0.55 * easeOutQuart(t));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, `rgba(${f.color}, ${alpha.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${f.color}, ${(alpha * 0.35).toFixed(3)})`);
        g.addColorStop(1, `rgba(${f.color}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
        nextFlashes.push(f);
      }
      flashesRef.current = nextFlashes;

      // Step & draw rising rockets with luminous golden tails + subtle ascending crackle
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.x += r.vx * step;
        r.y += r.vy * step;
        r.vy += 0.095 * step;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 11) r.trail.shift();

        for (let i = 1; i < r.trail.length; i += 1) {
          const t = i / r.trail.length;
          ctx.beginPath();
          ctx.moveTo(r.trail[i - 1].x, r.trail[i - 1].y);
          ctx.lineTo(r.trail[i].x, r.trail[i].y);
          ctx.strokeStyle = `rgba(255, 232, 168, ${(t * t * 0.85).toFixed(3)})`;
          ctx.lineWidth = 0.7 + t * 1.1;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Photorealistic inverse-square optical rocket tip bloom
        ctx.globalAlpha = 0.95;
        ctx.drawImage(rocketSprite, r.x - 8, r.y - 8, 16, 16);
        ctx.globalAlpha = 1;

        if (r.y <= r.targetY || r.vy >= -0.25) {
          burst(r);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Step & draw Hanabi sparks with 2-pass OLED luminous silk glow (zero shadowBlur overhead)
      const nextSparks: Spark[] = [];
      const pendingSubBursts: {
        x: number;
        y: number;
        paletteIndex: number;
      }[] = [];

      for (const s of sparksRef.current) {
        const dragFactor = Math.pow(s.drag, step);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * step;
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.age += step;

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > s.maxTrail) s.trail.shift();

        if (s.age >= s.life) {
          if (s.subBurst) {
            pendingSubBursts.push({
              x: s.x,
              y: s.y,
              paletteIndex: s.paletteIndex,
            });
          }
          continue;
        }

        const progress = s.age / s.life;
        // Real pyrotechnic burn curve: stay brilliantly lit through ~70% of flight, then ease smoothly down
        const envelope = 1 - Math.pow(progress, 3.2);
        const twinkle =
          progress > s.twinkleStart
            ? 0.72 + 0.28 * Math.sin(s.age * 0.58 + s.twinklePhase)
            : 1;
        const baseAlpha = Math.max(0, envelope * twinkle);

        const tLen = s.trail.length;
        if (tLen > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineCap = "round";
          // Silky tapered ribbon tail staying vivid until late burnout
          for (let i = 1; i < tLen; i += 1) {
            const frac = i / (tLen - 1);
            ctx.globalAlpha = baseAlpha * frac * frac * 0.92;
            ctx.lineWidth = Math.max(
              0.55,
              s.size * 1.2 * frac * (1 - progress * 0.22)
            );
            ctx.beginPath();
            ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y);
            ctx.lineTo(s.trail[i].x, s.trail[i].y);
            ctx.stroke();
          }
        }

        // Photorealistic inverse-square optical starlight sprite — holds steady brilliance without sudden dimming
        const sprite = getSprite(s.headColor);
        const drawSize = Math.max(5.5, s.size * 8.2 * (1 - progress * 0.25));
        ctx.globalAlpha = Math.min(1, baseAlpha * 1.08);
        ctx.drawImage(
          sprite,
          s.x - drawSize * 0.5,
          s.y - drawSize * 0.5,
          drawSize,
          drawSize
        );

        nextSparks.push(s);
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      // Step & draw authentic Moji-Hanabi ("Happy New Year 2027"):
      // Phase A: Whisper-faint dark ballistic expansion under real air drag (forming letter shape)
      // Phase B: Inside-out radial pyrotechnic ignition ("MENYALA!") with optical bloom sprites + star glints
      // Phase C: Staggered amber willow burnout winking out naturally into clean black night
      const nextMsgSparks: MessageSpark[] = [];
      let msgPresence = 0;

      for (const m of messageSparksRef.current) {
        m.prevX = m.x;
        m.prevY = m.y;
        const prevAge = m.age;
        m.age += step;

        const burnEnd = m.igniteFrame + m.burnFrames;
        const totalLife = burnEnd + m.fadeFrames;
        if (m.age >= totalLife) continue;

        if (m.age < m.igniteFrame) {
          // Phase A: Ballistic radial flight under real air drag — whisper-faint unlit fuse dots
          const dragFactor = Math.pow(0.84, step);
          m.x += m.vx * step;
          m.y += m.vy * step;
          m.vx *= dragFactor;
          m.vy *= dragFactor;

          const flightT = m.age / m.igniteFrame;
          // Very subtle ember glimmer while pellets spread out — dramatic contrast when they ignite!
          ctx.globalAlpha = 0.08 + flightT * 0.14;
          ctx.drawImage(amberBurnoutSprite, m.x - 2.5, m.y - 2.5, 5, 5);
        } else {
          // Continuous seamless Phase B + Phase C (ZERO abrupt brightness drop at burnEnd!):
          // Smooth ignition swell → steady luminous starlight burn → silky gravity-drift extinction
          if (prevAge < m.igniteFrame) {
            m.vx = m.burnVx;
            m.vy = m.burnVy;
            rimEnergyRef.current = 1;
            targetGlowRgbRef.current = [255, 220, 132];
          }
          const burnAge = m.age - m.igniteFrame;
          const fadeT =
            m.age > burnEnd ? clamp01((m.age - burnEnd) / m.fadeFrames) : 0;

          // Smooth physics transition: gentle suspension during burn → smooth gravity curve during burnout
          const grav = lerp(0.0014, 0.02, fadeT * fadeT);
          m.vx *= Math.pow(lerp(0.984, 0.968, fadeT), step);
          m.vy += grav * step;
          m.x += m.vx * step;
          m.y += m.vy * step;

          // Smooth 8-frame ignition swell + gentle 36-frame warm bloom (never flashes then suddenly dims!)
          const igniteIn = easeOutQuart(clamp01(burnAge / 8));
          const warmSwell =
            burnAge < 36 ? Math.pow(1 - burnAge / 36, 2) * 0.28 : 0;

          // Smooth ease-out extinction curve (stays radiant at 1.0 through burn, glides effortlessly to 0)
          const fadeEnvelope = 1 - easeInOutCubic(fadeT);

          // Gentle organic pyrotechnic shimmer (keeps brightness high & steady)
          const shimmer =
            0.84 +
            0.16 *
              Math.sin(burnAge * 0.55 + m.twinklePhase) *
              Math.cos(burnAge * 0.24 + m.crackleOffset);
          const glintBurst =
            m.glint && fadeT < 0.4
              ? Math.pow(
                  Math.max(0, Math.sin(burnAge * 0.24 + m.twinklePhase)),
                  8
                ) *
                (1 - fadeT * 2.5)
              : 0;

          const alpha = Math.min(1, igniteIn * fadeEnvelope * shimmer);
          if (fadeT < 0.5) {
            msgPresence = Math.max(msgPresence, alpha * 0.9);
          }

          // Subtle trailing spark streak as embers gently drift downward during late burnout
          if (fadeT > 0.12) {
            ctx.strokeStyle = m.color;
            ctx.globalAlpha = alpha * Math.min(0.55, fadeT * 0.7);
            ctx.lineWidth = Math.max(0.45, m.size * 0.75 * (1 - fadeT * 0.35));
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(m.prevX, m.prevY);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }

          // Single tight pinpoint sprite scale — razor-sharp legible letters, zero blurry mush!
          const sprite =
            fadeT > 0.6 ? amberBurnoutSprite : getSprite(m.color, true);
          const baseSize = m.size * (4.1 + warmSwell * 2.2 + glintBurst * 2.1);
          const spriteSize = baseSize * lerp(1, 0.52, fadeT);
          ctx.globalAlpha = alpha;
          ctx.drawImage(
            sprite,
            m.x - spriteSize * 0.5,
            m.y - spriteSize * 0.5,
            spriteSize,
            spriteSize
          );

          // Subtle delicate 4-point star glint only on sparse highlight stars (keeps lettering crisp)
          const crossIntensity = glintBurst * 0.85 * fadeEnvelope;
          if (crossIntensity > 0.32) {
            const arm = m.size * (2.6 + crossIntensity * 3.0);
            ctx.strokeStyle = "#fffdf6";
            ctx.globalAlpha = crossIntensity * 0.52;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(m.x - arm, m.y);
            ctx.lineTo(m.x + arm, m.y);
            ctx.moveTo(m.x, m.y - arm);
            ctx.lineTo(m.x, m.y + arm);
            ctx.stroke();
          }
        }

        nextMsgSparks.push(m);
      }
      ctx.globalAlpha = 1;
      messageSparksRef.current = nextMsgSparks;

      for (const sb of pendingSubBursts) {
        spawnMiniCluster(sb.x, sb.y, sb.paletteIndex);
        rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.25);
      }

      // 3-layer reactive ambient light area on top of the composer during Hanabi sessions:
      // Smoothly holds a rich steady floor while fireworks are active (never suddenly dimming!)
      const hasActiveHanabi =
        rocketsRef.current.length > 0 ||
        sparksRef.current.length > 0 ||
        messageSparksRef.current.length > 0;
      const inCelebration =
        skyPhaseRef.current === "celebration" ||
        (siteIsDarkRef.current && hasActiveHanabi);

      const targetFloor = inCelebration
        ? Math.max(0.64, msgPresence * 0.88)
        : 0;
      if (rimEnergyRef.current < targetFloor) {
        rimEnergyRef.current = Math.min(
          targetFloor,
          rimEnergyRef.current + 0.03 * step
        );
      } else {
        rimEnergyRef.current = Math.max(
          targetFloor,
          rimEnergyRef.current - 0.008 * step
        );
      }

      const nightFactor = clamp01((p - 0.56) / 0.35);
      const hanabiRim = Math.min(1, rimEnergyRef.current * nightFactor);
      const sunRim = activeSunPresence * 0.72;

      // Smoothly interpolate reactive glow tint toward the latest blooming Hanabi palette
      const gCur = glowRgbRef.current;
      const gTgt = targetGlowRgbRef.current;
      const colorEase = Math.min(1, 0.055 * step);
      gCur[0] += (gTgt[0] - gCur[0]) * colorEase;
      gCur[1] += (gTgt[1] - gCur[1]) * colorEase;
      gCur[2] += (gTgt[2] - gCur[2]) * colorEase;
      const gr = Math.round(gCur[0]);
      const gg = Math.round(gCur[1]);
      const gb = Math.round(gCur[2]);

      if (rimGlowRef.current) {
        if (activeSunNormX !== null && activeSunPresence > 0.04) {
          const pct = Math.round(activeSunNormX * 100);
          rimGlowRef.current.style.background = `linear-gradient(90deg, transparent ${Math.max(0, pct - 36)}%, rgba(255, 246, 214, 0.95) ${pct}%, transparent ${Math.min(100, pct + 36)}%)`;
          rimGlowRef.current.style.opacity = String(sunRim.toFixed(3));
        } else {
          rimGlowRef.current.style.background = `linear-gradient(90deg, transparent 2%, rgba(${gr}, ${gg}, ${gb}, 0.82) 24%, rgba(255, 248, 224, 1) 50%, rgba(${gr}, ${gg}, ${gb}, 0.82) 76%, transparent 98%)`;
          rimGlowRef.current.style.opacity = String(
            (nightFactor * 0.24 + hanabiRim * 0.76).toFixed(3)
          );
        }
      }
      if (auraRef.current) {
        auraRef.current.style.background = `radial-gradient(ellipse 82% 100% at 50% 100%, rgba(${gr}, ${gg}, ${gb}, 0.68) 0%, rgba(252, 220, 146, 0.34) 44%, transparent 78%)`;
        auraRef.current.style.opacity = String(
          (nightFactor * 0.18 + hanabiRim * 0.82).toFixed(3)
        );
      }
      if (innerGlowRef.current) {
        innerGlowRef.current.style.background = `radial-gradient(ellipse 76% 100% at 50% 0%, rgba(${gr}, ${gg}, ${gb}, 0.26) 0%, rgba(255, 236, 178, 0.1) 48%, transparent 82%)`;
        innerGlowRef.current.style.opacity = String(
          (nightFactor * 0.14 + hanabiRim * 0.86).toFixed(3)
        );
      }
    };

    window.__stepStudioFrame = (dtMs: number) => {
      advanceAndRender(dtMs);
    };

    const frame = (now: number) => {
      const rawDt = Math.min(34, now - lastTs);
      lastTs = now;
      if (!window.__STUDIO_MANUAL_CLOCK) {
        advanceAndRender(rawDt / timeScaleRef.current);
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      delete window.__stepStudioFrame;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [launchNewYearShow, launchShell, reducedMotion, scheduleCue, setAutoSiteTheme]);

  function triggerOrReplay() {
    if (reducedMotion) return;
    if (!siteIsDarkRef.current) {
      if (
        skyPhaseRef.current === "day_hold" ||
        skyPhaseRef.current === "day_idle"
      ) {
        skyPhaseRef.current = "sunset";
        phaseElapsedRef.current = 0;
        sunDirectionRef.current = "set";
      } else if (skyPhaseRef.current === "celebration") {
        // Extend night briefly for an extra celebratory burst
        phaseElapsedRef.current = Math.min(phaseElapsedRef.current, 1200);
        launchShell(0.5, 0.3, "message");
      } else if (skyPhaseRef.current === "sunrise") {
        skyPhaseRef.current = "sunset";
        sunDirectionRef.current = "set";
      }
    } else {
      launchNewYearShow();
    }
  }

  function handleSkyClick(e: MouseEvent<HTMLCanvasElement>) {
    if (reducedMotion) return;
    if (!siteIsDarkRef.current) {
      if (
        skyPhaseRef.current === "day_hold" ||
        skyPhaseRef.current === "day_idle"
      ) {
        skyPhaseRef.current = "sunset";
        phaseElapsedRef.current = 0;
        sunDirectionRef.current = "set";
        return;
      }
      if (skyPhaseRef.current !== "celebration") return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const { horizonY } = composerBoundsRef.current;
    if (e.clientY - rect.top > horizonY + 8) return;

    const xNorm = clamp01(((e.clientX - rect.left) / rect.width - 0.14) / 0.72);
    const yNorm = clamp01(
      (e.clientY - rect.top - rect.height * 0.14) /
        Math.max(40, horizonY - 48 - rect.height * 0.14)
    );
    launchShell(xNorm, yNorm);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;

    triggerOrReplay();
    setSent(true);
    setRecoil(true);
    window.setTimeout(() => {
      setRecoil(false);
    }, 170);
    window.setTimeout(() => {
      setSent(false);
    }, 1300);
  }

  function handleToolbarAction(xNorm: number, yNorm: number) {
    if (!siteIsDarkRef.current) {
      if (
        skyPhaseRef.current === "day_hold" ||
        skyPhaseRef.current === "day_idle"
      ) {
        skyPhaseRef.current = "sunset";
        phaseElapsedRef.current = 0;
        sunDirectionRef.current = "set";
        return;
      }
      if (skyPhaseRef.current !== "celebration") return;
    }
    launchShell(xNorm, yNorm);
  }

  return (
    <>
      {/* Full-stage canvas: Sunset → Hanabi "Happy New Year 2027" → Sunrise */}
      <canvas
        ref={canvasRef}
        onClick={handleSkyClick}
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full w-full cursor-default"
      />

      {/* Dead-center floating App Composer right in the middle of the canvas */}
      <div
        ref={composerWrapRef}
        className="relative z-10 w-[480px] max-w-full shrink-0 select-none"
      >
        {/* Exterior reactive horizon bloom hugging the top of the composer during Hanabi */}
        <div
          ref={auraRef}
          aria-hidden="true"
          style={{
            opacity: isNight ? 0.24 : 0,
            background:
              "radial-gradient(ellipse 76% 100% at 50% 100%, rgba(248, 212, 132, 0.58) 0%, transparent 76%)",
          }}
          className="pointer-events-none absolute inset-x-4 -top-10 h-16 blur-2xl"
        />

        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: isNight ? "oklch(0.172 0.005 70)" : "oklch(1 0 0)",
            boxShadow: isNight
              ? "0 0 0 1px oklch(1 0 0 / 0.14)"
              : "0 0 0 1px oklch(0.205 0.005 85 / 0.14)",
            transform: recoil ? "translateY(1.5px) scale(0.996)" : "translateY(0) scale(1)",
          }}
          className="relative overflow-hidden rounded-[22px] px-4 pb-3 pt-4 transition-[background-color,box-shadow,transform] duration-500 [transition-timing-function:var(--ease-out)]"
        >
          {/* Interior reflected firework light spilling gently onto the upper composer surface */}
          <div
            ref={innerGlowRef}
            aria-hidden="true"
            style={{
              opacity: isNight ? 0.2 : 0,
              background:
                "radial-gradient(ellipse 72% 100% at 50% 0%, rgba(248, 212, 132, 0.22) 0%, transparent 80%)",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-14"
          />

          {/* Crisp luminous specular bevel catching Hanabi flashes along the top edge */}
          <div
            ref={rimGlowRef}
            aria-hidden="true"
            style={{
              opacity: isNight ? 0.28 : 0,
              background:
                "linear-gradient(90deg, transparent 4%, rgba(246, 214, 134, 0.92) 50%, transparent 96%)",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
          />

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Message"
            placeholder="Ask anything…"
            spellCheck={false}
            style={{
              color: isNight
                ? "oklch(0.955 0.003 85)"
                : "oklch(0.205 0.005 85)",
            }}
            className="w-full bg-transparent px-1 text-[0.9375rem] leading-[1.45] tracking-[-0.012em] !outline-none transition-colors duration-700 placeholder:opacity-50"
          />

          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleToolbarAction(0.5, 0.26)}
                aria-label="Add attachment"
                style={{
                  color: isNight
                    ? "oklch(0.68 0.006 85)"
                    : "oklch(0.475 0.007 85)",
                }}
                className={`hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                  isNight
                    ? "hover:bg-white/[0.08] hover:text-white"
                    : "hover:bg-black/[0.06] hover:text-black"
                }`}
              >
                <PlusIcon
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </button>
              <button
                type="button"
                onClick={() => handleToolbarAction(0.24, 0.36)}
                aria-label="Attach file"
                style={{
                  color: isNight
                    ? "oklch(0.68 0.006 85)"
                    : "oklch(0.475 0.007 85)",
                }}
                className={`hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                  isNight
                    ? "hover:bg-white/[0.08] hover:text-white"
                    : "hover:bg-black/[0.06] hover:text-black"
                }`}
              >
                <PaperClipIcon
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleToolbarAction(0.76, 0.36)}
                aria-label="Voice input"
                style={{
                  color: isNight
                    ? "oklch(0.68 0.006 85)"
                    : "oklch(0.475 0.007 85)",
                }}
                className={`hit-expand inline-flex h-8 w-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 active:scale-[0.96] ${
                  isNight
                    ? "hover:bg-white/[0.08] hover:text-white"
                    : "hover:bg-black/[0.06] hover:text-black"
                }`}
              >
                <MicrophoneIcon
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </button>

              <button
                type="submit"
                aria-label={sent ? "Sent" : "Send message"}
                style={{
                  backgroundColor: isNight
                    ? "oklch(0.955 0.003 85)"
                    : "oklch(0.205 0.005 85)",
                  color: isNight
                    ? "oklch(0.15 0.003 260)"
                    : "oklch(0.994 0.002 85)",
                }}
                className="hit-expand relative inline-flex h-8 w-8 items-center justify-center rounded-full transition-[background-color,color,transform] duration-500 active:scale-[0.96]"
              >
                <span
                  className={`icon-swap absolute inset-0 flex items-center justify-center ${
                    sent ? "icon-swap-hidden" : "icon-swap-visible"
                  }`}
                >
                  <ArrowUpIcon
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                </span>
                <span
                  className={`icon-swap absolute inset-0 flex items-center justify-center ${
                    sent ? "icon-swap-visible" : "icon-swap-hidden"
                  }`}
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

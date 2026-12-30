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
  ox: number;
  oy: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  expandFrames: number;
  holdFrames: number;
  fadeFrames: number;
  color: string;
  size: number;
  twinklePhase: number;
  swayPhase: number;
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
  "#fff7d6",
  "#ffd86b",
  "#ffbe45",
  "#ff8fb1",
  "#7ceeff",
  "#ffd86b",
] as const;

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

const DAY_HOLD_MS = 750;
const SUNSET_DURATION_MS = 1850;
const CELEBRATION_DURATION_MS = 9600;
const SUNRISE_DURATION_MS = 2000;

/**
 * Sample crisp typography pixels onto an offscreen canvas so Hanabi sparks
 * physically assemble into "Happy New Year" / "2027" in mid-air.
 */
function sampleMessagePoints(
  centerX: number,
  centerY: number,
  maxWidth: number
): { x: number; y: number }[] {
  const off = document.createElement("canvas");
  const w = Math.min(480, Math.max(280, Math.round(maxWidth)));
  const h = 112;
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d");
  if (!octx) return [];

  octx.clearRect(0, 0, w, h);
  octx.fillStyle = "#ffffff";
  octx.textAlign = "center";
  octx.textBaseline = "middle";

  const scale = w / 420;
  const line1Size = Math.round(28 * scale);
  const line2Size = Math.round(44 * scale);

  octx.font = `600 ${line1Size}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
  octx.fillText("Happy New Year", w / 2, h * 0.31);

  octx.font = `700 ${line2Size}px "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
  octx.fillText("2027", w / 2, h * 0.72);

  const img = octx.getImageData(0, 0, w, h).data;
  const points: { x: number; y: number }[] = [];
  const step = 3;

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const alpha = img[(y * w + x) * 4 + 3];
      if (alpha > 115) {
        points.push({
          x: centerX - w / 2 + x + (Math.random() - 0.5) * 1.65,
          y: centerY - h / 2 + y + (Math.random() - 0.5) * 1.65,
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

  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const messageSparksRef = useRef<MessageSpark[]>([]);
  const flashesRef = useRef<BurstFlash[]>([]);
  const rimEnergyRef = useRef(0);
  const seqIdxRef = useRef(0);
  const timeoutsRef = useRef<number[]>([]);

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
  const [reducedMotion, setReducedMotion] = useState(false);

  const clearScheduled = useCallback(() => {
    for (const id of timeoutsRef.current) {
      window.clearTimeout(id);
    }
    timeoutsRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms * timeScaleRef.current);
    timeoutsRef.current.push(id);
  }, []);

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

  // ~9.7-second Midnight 00:00 Starmine Barrage (4 lush waves) → Grand Finale "Happy New Year 2027"
  const launchNewYearShow = useCallback(() => {
    if (reducedMotion) return;
    clearScheduled();

    // 0.00s–0.32s: Wave 1 — 00:00 rapid multi-rocket salvo climbing simultaneously across the full sky
    launchShell(0.1, 0.34, "kamuro");
    schedule(() => launchShell(0.9, 0.3, "kamuro"), 45);
    schedule(() => launchShell(0.24, 0.2, "ring"), 90);
    schedule(() => launchShell(0.76, 0.22, "botan"), 135);
    schedule(() => launchShell(0.38, 0.4, "palm"), 185);
    schedule(() => launchShell(0.62, 0.38, "senrin"), 230);
    schedule(() => launchShell(0.5, 0.16, "botan"), 285);

    // 1.15s–1.60s: Wave 2 — Second festive 00:00 starmine volley
    schedule(() => launchShell(0.08, 0.44, "senrin"), 1150);
    schedule(() => launchShell(0.92, 0.42, "senrin"), 1210);
    schedule(() => launchShell(0.2, 0.14, "palm"), 1280);
    schedule(() => launchShell(0.8, 0.16, "ring"), 1340);
    schedule(() => launchShell(0.36, 0.26, "kamuro"), 1420);
    schedule(() => launchShell(0.64, 0.24, "botan"), 1490);

    // 2.45s–3.05s: Wave 3 — Synchronized midnight crossing barrage (7 rockets together)
    schedule(() => launchShell(0.14, 0.22, "ring"), 2450);
    schedule(() => launchShell(0.86, 0.22, "ring"), 2500);
    schedule(() => launchShell(0.3, 0.38, "senrin"), 2580);
    schedule(() => launchShell(0.7, 0.36, "senrin"), 2640);
    schedule(() => launchShell(0.5, 0.18, "kamuro"), 2720);
    schedule(() => launchShell(0.06, 0.36, "palm"), 2820);
    schedule(() => launchShell(0.94, 0.34, "palm"), 2880);

    // 3.90s–4.50s: Wave 4 — Pre-finale crescendo sweeping left → center → right
    schedule(() => launchShell(0.12, 0.3, "botan"), 3900);
    schedule(() => launchShell(0.28, 0.18, "kamuro"), 3980);
    schedule(() => launchShell(0.5, 0.24, "ring"), 4060);
    schedule(() => launchShell(0.72, 0.18, "kamuro"), 4140);
    schedule(() => launchShell(0.88, 0.3, "botan"), 4220);
    schedule(() => launchShell(0.18, 0.44, "senrin"), 4320);
    schedule(() => launchShell(0.82, 0.44, "senrin"), 4380);

    // 5.40s–9.60s: Wave 5 GRAND FINALE (Last) — Lingering golden "Happy New Year 2027" + dual willow frames
    schedule(() => launchShell(0.5, 0.34, "message"), 5400);
    schedule(() => launchShell(0.1, 0.26, "kamuro"), 5460);
    schedule(() => launchShell(0.9, 0.26, "kamuro"), 5520);
    schedule(() => launchShell(0.14, 0.4, "senrin"), 6650);
    schedule(() => launchShell(0.86, 0.4, "senrin"), 6720);
  }, [clearScheduled, launchShell, reducedMotion, schedule]);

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
        schedule(() => launchNewYearShow(), 240);
      } else {
        skyPhaseRef.current = "day_hold";
        phaseElapsedRef.current = 0;
        sunsetProgressRef.current = 0;
        sunDirectionRef.current = "set";
        setIsNight(false);
      }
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
  }, [clearScheduled, launchNewYearShow, schedule]);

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
      flashesRef.current.push({
        x,
        y,
        age: 0,
        life: 18,
        radius: 135,
        color: "250, 224, 148",
      });

      // Subtle golden core flash ring around origin
      for (let i = 0; i < 20; i += 1) {
        const a = (i / 20) * Math.PI * 2;
        const s = 1.4 + Math.random() * 0.6;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          age: 0,
          life: 24 + Math.random() * 8,
          color: "#f8dc94",
          headColor: "#fffaf0",
          size: 1.0,
          drag: 0.93,
          gravity: 0.015,
          trail: [{ x, y }],
          maxTrail: 4,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleStart: 0.3,
          paletteIndex: 0,
        });
      }

      // Assemble luminous Hanabi embers into "Happy New Year / 2027"
      for (let i = 0; i < pts.length; i += 1) {
        const pt = pts[i];
        messageSparksRef.current.push({
          ox: x + (Math.random() - 0.5) * 14,
          oy: y + (Math.random() - 0.5) * 10,
          tx: pt.x,
          ty: pt.y,
          x,
          y,
          prevX: x,
          prevY: y,
          vx: (Math.random() - 0.5) * 0.38,
          vy: 0.05 + Math.random() * 0.22,
          age: 0,
          expandFrames: 24 + Math.random() * 8,
          holdFrames: 148 + Math.random() * 18,
          fadeFrames: 52 + Math.random() * 14,
          color: MESSAGE_EMBER_COLORS[i % MESSAGE_EMBER_COLORS.length],
          size: 0.95 + Math.random() * 0.85,
          twinklePhase: Math.random() * Math.PI * 2,
          swayPhase: Math.random() * Math.PI * 2,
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

      rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.9);
      flashesRef.current.push({
        x: rocket.x,
        y: rocket.y,
        age: 0,
        life: 14,
        radius: rocket.kind === "kamuro" || rocket.kind === "palm" ? 88 : 70,
        color: FLASH_RGBS[rocket.paletteIndex % FLASH_RGBS.length],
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

    let autoTimer = 175;
    let rafId = 0;
    let lastTs = performance.now();
    let clockSec = 0;

    const frame = (now: number) => {
      const rawDt = Math.min(34, now - lastTs);
      lastTs = now;
      const dtScaled = rawDt / timeScaleRef.current;
      const step = dtScaled / 16.6667;
      clockSec += dtScaled / 1000;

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
      if (!siteIsDarkRef.current) {
        // During sunset, stay bright while sun climbs left→noon, then darken smoothly as it sets right;
        // during sunrise, lighten smoothly as the new morning sun climbs from the left (East)
        const darkAlpha =
          skyPhaseRef.current === "sunset"
            ? easeInOutCubic(clamp01((p - 0.24) / 0.74))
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
          // Keep the entire 20px sun disc inside the composer's flat top edge (past the 22px corner radius)
          // so the real z-10 composer card naturally occludes it with zero floating flat cut-off
          const rx = Math.max(90, halfW - 46);
          const ry = Math.min(rx * 0.62, Math.max(84, horizonY - 52));

          let theta: number;
          let sunVisibility: number;

          if (skyPhaseRef.current === "sunset") {
            // Left (East, π) → Noon (π/2) → Right (West, 0)
            const t = easeInOutCubic(clamp01(p / 0.94));
            theta = Math.PI * (1 - t);
            const edgeSin = Math.sin(clamp01(p / 0.96) * Math.PI);
            sunVisibility = Math.pow(Math.max(0, edgeSin), 0.36);
          } else {
            // Sunrise: rises from Left (East, π) up the left dome arc into morning sky, then fades cleanly out
            const riseProgress = clamp01(1 - p);
            const tRise = easeInOutCubic(clamp01(riseProgress / 0.94));
            theta = Math.PI - tRise * (Math.PI * 0.46);
            const riseFadeIn = clamp01(riseProgress / 0.14);
            const morningFadeOut = 1 - clamp01((riseProgress - 0.66) / 0.34);
            sunVisibility = riseFadeIn * morningFadeOut;
          }

          const sunX = centerX + Math.cos(theta) * rx;
          const sunY = horizonY + 32 - Math.sin(theta) * ry;
          const sunRadius = lerp(19, 21, Math.sin(theta));
          const discRgb = sampleStops(SUN_DISC_STOPS, p);

          if (sunVisibility > 0.01) {
            // Subtle neutral-champagne solar halo (no orange cast, no hard clip seam)
            const corona = ctx.createRadialGradient(
              sunX,
              sunY,
              sunRadius * 0.4,
              sunX,
              sunY,
              sunRadius * 3.8
            );
            corona.addColorStop(
              0,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, ${(0.34 * sunVisibility).toFixed(3)})`
            );
            corona.addColorStop(
              0.5,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, ${(0.1 * sunVisibility).toFixed(3)})`
            );
            corona.addColorStop(
              1,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, 0)`
            );
            ctx.fillStyle = corona;
            ctx.beginPath();
            ctx.arc(sunX, sunY, sunRadius * 3.8, 0, Math.PI * 2);
            ctx.fill();

            // Full unclipped solar disc — physically occluded by the z-10 opaque composer card
            const discGrad = ctx.createRadialGradient(
              sunX,
              sunY - sunRadius * 0.14,
              sunRadius * 0.1,
              sunX,
              sunY,
              sunRadius
            );
            discGrad.addColorStop(
              0,
              `rgba(255, 254, 248, ${(0.96 * sunVisibility).toFixed(3)})`
            );
            discGrad.addColorStop(
              0.78,
              `rgba(${discRgb[0]}, ${discRgb[1]}, ${discRgb[2]}, ${(0.9 * sunVisibility).toFixed(3)})`
            );
            discGrad.addColorStop(
              1,
              `rgba(232, 214, 168, ${(0.72 * sunVisibility).toFixed(3)})`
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
      if (siteIsDarkRef.current && skyPhaseRef.current === "night") {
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
          schedule(() => launchShell(rightLane, 0.18 + Math.random() * 0.28), 90);
          if (baseIdx % 2 === 0) {
            schedule(
              () => launchShell(0.42 + Math.random() * 0.16, 0.16 + Math.random() * 0.22),
              180
            );
          }
          autoTimer = 108 + Math.random() * 32;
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

      // Step & draw rising rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.x += r.vx * step;
        r.y += r.vy * step;
        r.vy += 0.095 * step;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        for (let i = 1; i < r.trail.length; i += 1) {
          const t = i / r.trail.length;
          ctx.beginPath();
          ctx.moveTo(r.trail[i - 1].x, r.trail[i - 1].y);
          ctx.lineTo(r.trail[i].x, r.trail[i].y);
          ctx.strokeStyle = `rgba(250, 228, 168, ${(t * 0.7).toFixed(3)})`;
          ctx.lineWidth = 0.65 + t * 0.75;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        ctx.fillStyle = "#fff8e8";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.45, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.25) {
          burst(r);
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Step & draw regular Hanabi sparks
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
        const twinkle =
          progress > s.twinkleStart
            ? 0.55 + 0.45 * Math.sin(s.age * 0.62 + s.twinklePhase)
            : 1;
        const baseAlpha = Math.max(0, (1 - Math.pow(progress, 1.6)) * twinkle);

        const tLen = s.trail.length;
        if (tLen > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineCap = "round";
          for (let i = 1; i < tLen; i += 1) {
            const frac = i / (tLen - 1);
            ctx.globalAlpha = baseAlpha * frac * frac * 0.9;
            ctx.lineWidth = Math.max(
              0.42,
              s.size * frac * (1 - progress * 0.35)
            );
            ctx.beginPath();
            ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y);
            ctx.lineTo(s.trail[i].x, s.trail[i].y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = s.headColor;
        ctx.globalAlpha = baseAlpha * 0.92;
        ctx.beginPath();
        ctx.arc(
          s.x,
          s.y,
          Math.max(0.45, s.size * 0.68 * (1 - progress * 0.45)),
          0,
          Math.PI * 2
        );
        ctx.fill();

        nextSparks.push(s);
      }
      ctx.globalAlpha = 1;
      sparksRef.current = nextSparks;

      // Step & draw Moji-Hanabi sparks spelling "Happy New Year 2027"
      const nextMsgSparks: MessageSpark[] = [];
      let msgPresence = 0;

      for (const m of messageSparksRef.current) {
        m.prevX = m.x;
        m.prevY = m.y;
        m.age += step;

        const holdEnd = m.expandFrames + m.holdFrames;
        const totalLife = holdEnd + m.fadeFrames;
        if (m.age >= totalLife) continue;

        let alpha = 1;
        if (m.age < m.expandFrames) {
          const t = easeOutQuart(m.age / m.expandFrames);
          m.x = lerp(m.ox, m.tx, t);
          m.y = lerp(m.oy, m.ty, t);
          alpha = Math.min(1, (m.age / m.expandFrames) * 1.4);

          // Brief luminous expansion streak as sparks fly into glyph strokes
          ctx.strokeStyle = m.color;
          ctx.globalAlpha = alpha * 0.42;
          ctx.lineWidth = m.size * 0.85;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(m.prevX, m.prevY);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        } else if (m.age < holdEnd) {
          const holdAge = m.age - m.expandFrames;
          // Gentle alive starlight micro-shimmer on the exact letter contour
          m.x = m.tx + Math.sin(holdAge * 0.12 + m.swayPhase) * 0.35;
          m.y =
            m.ty +
            Math.cos(holdAge * 0.1 + m.swayPhase) * 0.25 +
            holdAge * 0.015;
          const shimmer = 0.72 + 0.28 * Math.sin(m.age * 0.42 + m.twinklePhase);
          alpha = shimmer;
          msgPresence = Math.max(msgPresence, 0.7);
        } else {
          // Graceful willow stardust cascade & dissolve
          const fadeT = (m.age - holdEnd) / m.fadeFrames;
          m.vy += 0.022 * step;
          m.vx *= Math.pow(0.97, step);
          m.x += m.vx * step;
          m.y += m.vy * step;
          const twinkle =
            0.5 + 0.5 * Math.sin(m.age * 0.65 + m.twinklePhase);
          alpha = Math.max(0, (1 - Math.pow(fadeT, 1.4)) * twinkle);

          ctx.strokeStyle = m.color;
          ctx.globalAlpha = alpha * 0.45;
          ctx.lineWidth = Math.max(0.45, m.size * 0.6);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(m.prevX, m.prevY);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }

        // Outer golden spark ember
        ctx.fillStyle = m.color;
        ctx.globalAlpha = alpha * 0.92;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();

        // Crisp hot white pinpoint core
        ctx.fillStyle = "#fffef8";
        ctx.globalAlpha = alpha * 0.75;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 0.48, 0, Math.PI * 2);
        ctx.fill();

        nextMsgSparks.push(m);
      }
      ctx.globalAlpha = 1;
      messageSparksRef.current = nextMsgSparks;

      // Soft ambient golden halo behind the shimmering "Happy New Year 2027" sparks
      if (msgPresence > 0.01) {
        const msgY = Math.max(74, horizonY - 84);
        const halo = ctx.createRadialGradient(
          w * 0.5,
          msgY,
          12,
          w * 0.5,
          msgY,
          Math.min(260, w * 0.36)
        );
        halo.addColorStop(
          0,
          `rgba(248, 214, 132, ${(msgPresence * 0.14).toFixed(3)})`
        );
        halo.addColorStop(1, "rgba(248, 214, 132, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, horizonY + 8);
      }

      for (const sb of pendingSubBursts) {
        spawnMiniCluster(sb.x, sb.y, sb.paletteIndex);
        rimEnergyRef.current = Math.min(1, rimEnergyRef.current + 0.25);
      }

      // Reflected top-edge champagne rim glint (active during night Hanabi bursts only, zero orange during day)
      rimEnergyRef.current = Math.max(
        msgPresence * 0.42,
        rimEnergyRef.current - 0.022 * step
      );
      const nightFactor = clamp01((p - 0.56) / 0.35);
      const totalRim = rimEnergyRef.current * nightFactor;

      if (rimGlowRef.current) {
        rimGlowRef.current.style.opacity = String(
          (nightFactor * 0.18 + totalRim * 0.82).toFixed(3)
        );
      }
      if (auraRef.current) {
        auraRef.current.style.opacity = String(
          (nightFactor * 0.1 + totalRim * 0.5).toFixed(3)
        );
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [launchNewYearShow, launchShell, reducedMotion, schedule, setAutoSiteTheme]);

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
        {/* Soft reflected champagne aura kissing the top of the centered composer (night only) */}
        <div
          ref={auraRef}
          aria-hidden="true"
          style={{
            opacity: isNight ? 0.14 : 0,
            background:
              "radial-gradient(ellipse 68% 100% at 50% 100%, oklch(0.84 0.14 82 / 0.55) 0%, transparent 72%)",
          }}
          className="pointer-events-none absolute inset-x-10 -top-6 h-10 blur-xl transition-opacity duration-500"
        />

        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: isNight ? "oklch(0.172 0.005 70)" : "oklch(1 0 0)",
            boxShadow: isNight
              ? "0 0 0 1px oklch(1 0 0 / 0.14)"
              : "0 0 0 1px oklch(0.205 0.005 85 / 0.14)",
          }}
          className="relative overflow-hidden rounded-[22px] px-4 pb-3 pt-4 transition-[background-color,box-shadow] duration-700 [transition-timing-function:var(--ease-out)]"
        >
          {/* Reflected specular glint along the top edge of the composer (night Hanabi only) */}
          <div
            ref={rimGlowRef}
            aria-hidden="true"
            style={{
              opacity: isNight ? 0.22 : 0,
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

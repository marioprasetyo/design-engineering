#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

// Set CHROME_PATH and FFMPEG_PATH on a computer that isn't a Mac
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG_PATH = process.env.FFMPEG_PATH || "/opt/homebrew/bin/ffmpeg";
const BASE_URL = process.env.LAB_URL || "http://localhost:3000";

function parseArgs(argv) {
  const args = { slug: "nested-radius-lab", theme: "light", out: "", zoom: 1 };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--theme" && argv[i + 1]) {
      args.theme = argv[i + 1];
      i += 1;
    } else if (token === "--out" && argv[i + 1]) {
      args.out = argv[i + 1];
      i += 1;
    } else if (token === "--zoom" && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 2) {
        args.zoom = parsed;
      }
      i += 1;
    } else if (!token.startsWith("--")) {
      args.slug = token;
    }
  }
  return args;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

const MACOS_CURSOR_SVG = `
<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.28));">
  <path d="M5.5 3.2L18.8 14.1L12.7 14.9L15.6 20.6L13.1 21.8L10.2 16.1L5.8 19.9L5.5 3.2Z" fill="#111111" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>
</svg>
`;

async function choreographNestedRadius({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const sameTab = await page.getByRole("tab", { name: "Same radius" }).boundingBox();
  const concentricTab = await page.getByRole("tab", { name: "Concentric" }).boundingBox();
  const cornerHandle = await page
    .locator('button[title="Drag corner to adjust radius"]')
    .boundingBox();
  const paddingSlider = await page.locator('input[type="range"]').nth(1).boundingBox();

  if (!sameTab || !concentricTab || !cornerHandle || !paddingSlider) {
    throw new Error("Could not locate Day 001 interactive controls.");
  }

  const samePt = { x: sameTab.x + sameTab.width / 2, y: sameTab.y + sameTab.height / 2 };
  const concentricPt = {
    x: concentricTab.x + concentricTab.width / 2,
    y: concentricTab.y + concentricTab.height / 2,
  };
  const cornerPt = {
    x: cornerHandle.x + cornerHandle.width / 2,
    y: cornerHandle.y + cornerHandle.height / 2,
  };
  const padY = paddingSlider.y + paddingSlider.height / 2;
  const padXFor = (val) =>
    paddingSlider.x + 7 + ((val - 6) / 16) * (paddingSlider.width - 14);

  await hold(0.55);
  await syncCursor(stageBox.x + stageBox.width * 0.7, stageBox.y + stageBox.height * 0.8, false, true);
  await glideTo(samePt.x, samePt.y, 0.55);
  await clickHere();
  await hold(1.15);

  await glideTo(concentricPt.x, concentricPt.y, 0.35);
  await clickHere();
  await hold(0.8);

  await glideTo(cornerPt.x, cornerPt.y, 0.5);
  await page.mouse.down();
  await syncCursor(cornerPt.x, cornerPt.y, true, true);
  await hold(0.06);
  await glideTo(cornerPt.x + 15, cornerPt.y + 15, 0.65, true);
  await hold(0.18);
  await glideTo(cornerPt.x - 14, cornerPt.y - 14, 0.75, true);
  await hold(0.18);
  await glideTo(cornerPt.x, cornerPt.y, 0.55, true);
  await page.mouse.up();
  await syncCursor(cornerPt.x, cornerPt.y, false, true);
  await hold(0.15);

  await glideTo(padXFor(12), padY, 0.45);
  await page.mouse.down();
  await syncCursor(padXFor(12), padY, true, true);
  await glideTo(padXFor(21), padY, 0.7, true);
  await hold(0.25);
  await glideTo(padXFor(12), padY, 0.65, true);
  await page.mouse.up();
  await syncCursor(padXFor(12), padY, false, true);

  await glideTo(stageBox.x + stageBox.width * 0.72, stageBox.y + stageBox.height * 0.8, 0.45);
  await hold(0.45);
}

async function choreographOpticalPadding({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const geoTab = await page.getByRole("tab", { name: "Geometric" }).boundingBox();
  const optTab = await page.getByRole("tab", { name: "Optical" }).boundingBox();
  const guidesBtn = await page.getByRole("button", { name: "Guides" }).boundingBox();
  const slider = await page.locator('input[type="range"]').first().boundingBox();

  if (!geoTab || !optTab || !guidesBtn || !slider) {
    throw new Error("Could not locate Day 002 interactive controls.");
  }

  const geoPt = { x: geoTab.x + geoTab.width / 2, y: geoTab.y + geoTab.height / 2 };
  const optPt = { x: optTab.x + optTab.width / 2, y: optTab.y + optTab.height / 2 };
  const guidesPt = { x: guidesBtn.x + guidesBtn.width / 2, y: guidesBtn.y + guidesBtn.height / 2 };
  const sliderY = slider.y + slider.height / 2;
  const sliderXFor = (val) => slider.x + 7 + ((val - 1) / 5) * (slider.width - 14);

  // 0.0 -> 0.6s: Rest on Optical with Guides ON
  await hold(0.55);

  // 0.55 -> 2.3s: Click Geometric (see 18/18 equal pad + Play shift left)
  await syncCursor(stageBox.x + stageBox.width * 0.7, stageBox.y + stageBox.height * 0.78, false, true);
  await glideTo(geoPt.x, geoPt.y, 0.5);
  await clickHere();
  await hold(1.1);

  // 2.3 -> 3.6s: Click Optical (snap to 14/18 + Play optically centered)
  await glideTo(optPt.x, optPt.y, 0.35);
  await clickHere();
  await hold(0.8);

  // 3.6 -> 5.9s: Scrub Icon-side trim slider (4 -> 6 -> 2 -> 4)
  await glideTo(sliderXFor(4), sliderY, 0.45);
  await page.mouse.down();
  await syncCursor(sliderXFor(4), sliderY, true, true);
  await glideTo(sliderXFor(6), sliderY, 0.55, true);
  await hold(0.2);
  await glideTo(sliderXFor(2), sliderY, 0.65, true);
  await hold(0.18);
  await glideTo(sliderXFor(4), sliderY, 0.45, true);
  await page.mouse.up();
  await syncCursor(sliderXFor(4), sliderY, false, true);

  // 5.9 -> 8.1s: Toggle Guides OFF to judge pure eye balance, flip Geometric -> Optical
  await glideTo(guidesPt.x, guidesPt.y, 0.45);
  await clickHere();
  await hold(0.45);
  await glideTo(geoPt.x, geoPt.y, 0.45);
  await clickHere();
  await hold(0.6);
  await glideTo(optPt.x, optPt.y, 0.3);
  await clickHere();

  // 8.1 -> 9.0s: Rest cleanly
  await glideTo(stageBox.x + stageBox.width * 0.72, stageBox.y + stageBox.height * 0.78, 0.4);
  await hold(0.45);
}

async function choreographTabularNums({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const fastTab = await page.getByRole("tab", { name: "2×" }).boundingBox();
  const normalTab = await page.getByRole("tab", { name: "1×" }).boundingBox();
  const pauseBtn = await page.getByRole("button", { name: "Pause" }).boundingBox();

  if (!fastTab || !normalTab || !pauseBtn) {
    throw new Error("Could not locate Day 003 interactive controls.");
  }

  const fastPt = { x: fastTab.x + fastTab.width / 2, y: fastTab.y + fastTab.height / 2 };
  const normalPt = { x: normalTab.x + normalTab.width / 2, y: normalTab.y + normalTab.height / 2 };
  const pausePt = { x: pauseBtn.x + pauseBtn.width / 2, y: pauseBtn.y + pauseBtn.height / 2 };

  // 0.0 -> 2.4s: Let 1x race run cleanly so viewer sees top row jitter vs bottom row locked
  await hold(2.2);

  // 2.2 -> 5.4s: Glide to 2x speed and click to amplify the proportional jitter
  await syncCursor(stageBox.x + stageBox.width * 0.7, stageBox.y + stageBox.height * 0.78, false, true);
  await glideTo(fastPt.x, fastPt.y, 0.5);
  await clickHere();
  await hold(2.5);

  // 5.4 -> 7.2s: Pause briefly so viewer reads the measured ±px layout shift vs 0.0px shift
  await glideTo(pausePt.x, pausePt.y, 0.45);
  await clickHere();
  await hold(1.1);
  // Resume
  await clickHere();

  // 7.2 -> 9.0s: Switch back to 1x and glide cursor away cleanly
  await glideTo(normalPt.x, normalPt.y, 0.4);
  await clickHere();
  await glideTo(stageBox.x + stageBox.width * 0.72, stageBox.y + stageBox.height * 0.78, 0.45);
  await hold(0.9);
}

async function choreographOpticalRag({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const defaultTab = await page.getByRole("tab", { name: "Default" }).boundingBox();
  const opticalTab = await page.getByRole("tab", { name: "Optical" }).boundingBox();
  const colSlider = await page.locator('input[type="range"]').nth(0).boundingBox();
  const trackSlider = await page.locator('input[type="range"]').nth(1).boundingBox();

  if (!defaultTab || !opticalTab || !colSlider || !trackSlider) {
    throw new Error("Could not locate Day 004 interactive controls.");
  }

  const center = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
  const defPt = center(defaultTab);
  const optPt = center(opticalTab);
  const colY = colSlider.y + colSlider.height / 2;
  const colXFor = (val) =>
    colSlider.x + 7 + ((val - 240) / (340 - 240)) * (colSlider.width - 14);
  const trkY = trackSlider.y + trackSlider.height / 2;
  const trkXFor = (val) =>
    trackSlider.x + 7 + (val / 20) * (trackSlider.width - 14);

  // 0.0 -> 0.8s: Start on Default so viewer immediately sees Poor rag + Widow
  await hold(0.8);

  // Click Optical -> watch the jagged red contour & Widow vanish into Calm rag
  await syncCursor(
    stageBox.x + stageBox.width * 0.7,
    stageBox.y + stageBox.height * 0.78,
    false,
    true
  );
  await glideTo(optPt.x, optPt.y, 0.5);
  await clickHere();
  await hold(1.1);

  // Resize column width live while Optical solver keeps rag calm
  await glideTo(colXFor(286), colY, 0.45);
  await page.mouse.down();
  await syncCursor(colXFor(286), colY, true, true);
  await glideTo(colXFor(252), colY, 0.75, true);
  await hold(0.22);
  await glideTo(colXFor(326), colY, 0.85, true);
  await hold(0.22);
  await glideTo(colXFor(286), colY, 0.6, true);
  await page.mouse.up();
  await syncCursor(colXFor(286), colY, false, true);

  // Toggle Default -> Optical one last time for unmistakable Before / After
  await glideTo(defPt.x, defPt.y, 0.42);
  await clickHere();
  await hold(0.85);
  await glideTo(optPt.x, optPt.y, 0.34);
  await clickHere();

  await glideTo(
    stageBox.x + stageBox.width * 0.72,
    stageBox.y + stageBox.height * 0.78,
    0.45
  );
  await hold(0.7);
}

async function choreographNewYearComposer({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
  theme,
}) {
  const sendBtn = await page
    .getByRole("button", { name: /Send message/i })
    .boundingBox();

  if (!sendBtn) {
    throw new Error("Could not locate Day 005 Send button.");
  }

  const sendPt = {
    x: sendBtn.x + sendBtn.width / 2,
    y: sendBtn.y + sendBtn.height / 2,
  };

  if (theme === "light") {
    // 15.3s complete New Year's Eve → Morning arc:
    // 0.0 -> 0.59s: cursor glides onto Send and triggers Sunset
    await syncCursor(
      stageBox.x + stageBox.width * 0.68,
      stageBox.y + stageBox.height * 0.72,
      false,
      true
    );
    await glideTo(sendPt.x, sendPt.y, 0.45);
    await clickHere();
    // Move cursor cleanly off to the lower-right resting spot
    await glideTo(
      stageBox.x + stageBox.width * 0.74,
      stageBox.y + stageBox.height * 0.82,
      0.55
    );
    // Hide cursor smoothly while Sunset (2.05s) → 5-wave 00:00 Hanabi + Finale (9.5s) → East Sunrise (2.1s) unfolds
    await syncCursor(
      stageBox.x + stageBox.width * 0.74,
      stageBox.y + stageBox.height * 0.82,
      false,
      false
    );
    await hold(13.86);
  } else {
    // Dark mode 15.0s 00:00 Hanabi showcase:
    await syncCursor(
      stageBox.x + stageBox.width * 0.68,
      stageBox.y + stageBox.height * 0.72,
      false,
      true
    );
    await glideTo(sendPt.x, sendPt.y, 0.45);
    await clickHere();
    await glideTo(
      stageBox.x + stageBox.width * 0.74,
      stageBox.y + stageBox.height * 0.82,
      0.55
    );
    await syncCursor(
      stageBox.x + stageBox.width * 0.74,
      stageBox.y + stageBox.height * 0.82,
      false,
      false
    );
    // Hold across all 5 waves + lingering "Happy New Year 2027" finale + encore ambient salvos
    await hold(13.86);
  }
}

async function choreographEditorialLayout({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const layoutNow = () =>
    page.evaluate(() => document.querySelector("[data-layout]").dataset.layout);

  const hasFont = await page.evaluate(async () => {
    const faces = await document.fonts.load('500 40px "Switzer"', "The train");
    return faces.length > 0;
  });
  if (!hasFont) throw new Error("Switzer did not load from Fontshare.");

  // The page opens on Staggered. Go back to Plain off camera.
  await page.getByRole("button", { name: "Previous layout" }).click();
  for (let i = 0; i < 90; i += 1) {
    await page.evaluate(() => window.__stepStudioFrame(1000 / 60));
  }
  if ((await layoutNow()) !== "plain") {
    throw new Error("Day 006 did not start on Plain.");
  }

  const next = await page
    .getByRole("button", { name: "Next layout" })
    .boundingBox();
  if (!next) throw new Error("Could not locate the Day 006 arrows.");
  // The pointer rests below the arrow, so the arrow stays readable
  const nextPt = {
    x: next.x + next.width / 2 + 3,
    y: next.y + next.height / 2 + 7,
  };

  // Each layout, and how long it rests once the 0.9s move is done
  const steps = [
    ["staggered", 0.75],
    ["stepped", 0.5],
    ["cover", 0.55],
    ["corners", 0.5],
    ["strip", 0.5],
    ["quote", 0.75],
    ["quiet", 0.5],
    ["edges", 0.55],
    ["ledge", 0.5],
    ["between", 0.5],
    ["skyline", 0.5],
    ["pairs", 1.5],
  ];

  await syncCursor(
    stageBox.x + stageBox.width * 0.86,
    stageBox.y + stageBox.height * 0.24,
    false,
    true
  );
  await hold(0.35);
  await glideTo(nextPt.x, nextPt.y, 0.5);

  for (const [id, rest] of steps) {
    await clickHere();
    if ((await layoutNow()) !== id) {
      throw new Error(`Expected ${id}, got ${await layoutNow()}.`);
    }
    // The click already used 0.14s of the move
    await hold(0.9 - 0.14 + rest);
  }
}

/** One press on Kill slop, the six passes run by themselves, then a look at three hours. */
async function choreographKillAiSlop({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const passNow = () =>
    page.locator('[aria-label="Cleanup"] p span').nth(1).textContent();
  const middle = async (locator) => {
    const box = await locator.boundingBox();
    if (!box) throw new Error("Could not locate a Day 007 control.");
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const run = await middle(page.getByRole("button", { name: "Kill slop" }));

  await syncCursor(
    stageBox.x + stageBox.width * 0.62,
    stageBox.y + stageBox.height * 0.62,
    false,
    true
  );
  await hold(1.1);
  await glideTo(run.x + 8, run.y + 6, 0.6);
  await hold(0.15);
  await clickHere();

  // Six moves of 0.85s, with 0.7s to look at each of the first five
  await hold(6 * 0.85 + 5 * 0.7 + 0.4);
  if ((await passNow()) !== "6/6") {
    throw new Error(`Expected 6/6, got ${await passNow()}.`);
  }
  await hold(1);

  // Across the chart: the hour under the pointer takes the orange in every chart
  const hour = (i) =>
    middle(page.getByRole("region", { name: "Sales by hour" }).getByRole("button").nth(i));
  const noon = await hour(5);
  await glideTo(noon.x, noon.y + 46, 0.8);
  await hold(0.7);
  const ten = await hour(3);
  await glideTo(ten.x, ten.y + 46, 0.45);
  await hold(0.6);
  const eight = await hour(1);
  await glideTo(eight.x, eight.y + 46, 0.45);
  await hold(1.3);
}

/**
 * Runs in the page. Replaces the clock with one the recorder moves by exactly
 * one frame at a time, so slow screenshots of photos never change the speed.
 * Covers requestAnimationFrame, performance.now, timeouts and CSS transitions.
 */
function installFrameClock() {
  const realNow = performance.now.bind(performance);
  const realRaf = window.requestAnimationFrame.bind(window);
  const realCancel = window.cancelAnimationFrame.bind(window);
  let manual = false;
  let now = 0;
  let nextId = 1e9;
  let queue = new Map();

  performance.now = () => (manual ? now : realNow());
  window.requestAnimationFrame = (cb) => {
    if (!manual) return realRaf(cb);
    nextId += 1;
    queue.set(nextId, cb);
    return nextId;
  };
  window.cancelAnimationFrame = (id) => {
    if (!queue.delete(id)) realCancel(id);
  };

  const realTimeout = window.setTimeout.bind(window);
  const realClear = window.clearTimeout.bind(window);
  const timers = new Map();
  window.setTimeout = (cb, wait = 0, ...args) => {
    if (!manual || typeof cb !== "function") return realTimeout(cb, wait, ...args);
    nextId += 1;
    timers.set(nextId, { at: now + wait, run: () => cb(...args) });
    return nextId;
  };
  window.clearTimeout = (id) => {
    if (!timers.delete(id)) realClear(id);
  };

  const started = new WeakSet();
  window.__resetStudioScene = () => {
    now = realNow();
    manual = true;
  };
  // Returns whether anything moved, so the recorder can reuse a still frame
  window.__stepStudioFrame = async (ms) => {
    now += ms;
    const callbacks = queue;
    queue = new Map();
    for (const cb of callbacks.values()) cb(now);
    let fired = false;
    for (const [id, timer] of [...timers]) {
      if (timer.at > now || !timers.delete(id)) continue;
      timer.run();
      fired = true;
    }
    // Let React draw what the timers changed, or a new move would show a few frames ahead
    if (fired) await new Promise((done) => realTimeout(done, 30));

    const animations = document.getAnimations();
    for (const animation of animations) {
      if (!started.has(animation)) {
        started.add(animation);
        animation.pause();
        animation.currentTime = 0;
      }
      const end = animation.effect.getComputedTiming().endTime;
      const time = Number(animation.currentTime) + ms;
      // Frames add up to just under the end, 949.999 of 950, and that has to count
      if (time >= end - 0.01) animation.finish();
      else animation.currentTime = time;
    }
    return fired || callbacks.size > 0 || animations.length > 0;
  };
}

// Days recorded one exact frame at a time, and the viewport that suits them
const FRAME_CLOCK_DAYS = {
  // A 1024px stage, where -3px is the letter spacing the layouts are drawn for
  "editorial-layout": { width: 1072, height: 760 },
  // A 960px stage, so each small square is a whole number of video pixels
  "kill-ai-slop": { width: 1008, height: 760 },
};

const CHOREOGRAPHIES = {
  "nested-radius-lab": choreographNestedRadius,
  "optical-button-padding": choreographOpticalPadding,
  "tabular-nums-race": choreographTabularNums,
  "optical-rag": choreographOpticalRag,
  "new-year-composer": choreographNewYearComposer,
  "editorial-layout": choreographEditorialLayout,
  "kill-ai-slop": choreographKillAiSlop,
};

async function main() {
  const { slug, theme, out, zoom } = parseArgs(process.argv.slice(2));
  const runChoreography = CHOREOGRAPHIES[slug];
  if (!runChoreography) {
    throw new Error(
      `No choreography registered for "${slug}". Available: ${Object.keys(CHOREOGRAPHIES).join(", ")}`
    );
  }

  const recordingsDir = path.join(process.cwd(), "recordings");
  fs.mkdirSync(recordingsDir, { recursive: true });

  const outPath = out || path.join(recordingsDir, `${slug}-${theme}.mp4`);

  const OUTPUT_FPS = 60;
  const SLOWMO_FACTOR = 4;
  const WALL_FRAME_MS = (1000 / OUTPUT_FPS) * SLOWMO_FACTOR;

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--disable-gpu-vsync",
      "--hide-scrollbars",
      "--force-color-profile=srgb",
    ],
  });

  const context = await browser.newContext({
    viewport: FRAME_CLOCK_DAYS[slug] ?? { width: 1280, height: 800 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

  // Lock deterministic 1.00x manual clock for studio-steppable canvas experiments (zero drift!)
  if (slug === "new-year-composer") {
    await page.addInitScript(() => {
      window.__STUDIO_MANUAL_CLOCK = true;
    });
  }

  if (FRAME_CLOCK_DAYS[slug]) {
    await page.addInitScript(installFrameClock);
  }

  await page.goto(`${BASE_URL}/lab/${slug}`, { waitUntil: "networkidle" });
  await page.evaluate(async (desiredTheme) => {
    await document.fonts.ready;
    document.documentElement.classList.toggle("dark", desiredTheme === "dark");
    const style = document.createElement("style");
    style.textContent = `
      nextjs-portal, [data-nextjs-toast], [data-capture-hide="true"] { display: none !important; }
      * { cursor: none !important; }
    `;
    document.head.appendChild(style);
  }, theme);

  // Enable 0.25x slow-mo (Alt+M) for non-manual-clock experiments, and Clean Capture Mode (Alt+C)
  const useManualClock = await page.evaluate(
    () => typeof window.__stepStudioFrame === "function"
  );
  if (!useManualClock) {
    await page.keyboard.press("Alt+KeyM");
  }
  await page.keyboard.press("Alt+KeyC");
  await page.waitForTimeout(300);

  if (useManualClock) {
    await page.evaluate((desiredDark) => {
      window.__resetStudioScene?.(desiredDark);
      window.__stepStudioFrame?.(0);
    }, theme === "dark");
    await page.waitForTimeout(50);
  }

  const stageBox = await page
    .locator('[aria-label="16:9 interactive recording stage"]')
    .boundingBox();
  if (!stageBox) {
    throw new Error("Could not locate 16:9 recording stage.");
  }

  // Tight centered 16:9 crop when zoom > 1, rasterized at native 1920px+ Retina scale
  const cropW = stageBox.width / zoom;
  const cropH = stageBox.height / zoom;
  const captureClip = {
    x: stageBox.x + (stageBox.width - cropW) / 2,
    y: stageBox.y + (stageBox.height - cropH) / 2,
    width: cropW,
    height: cropH,
    // Frame clock days render at exactly twice the video size
    scale: FRAME_CLOCK_DAYS[slug]
      ? 1920 / cropW
      : Math.max(2, Math.ceil((1920 / cropW) * 10) / 10),
  };

  await page.evaluate((svg) => {
    const el = document.createElement("div");
    el.id = "__studio_cursor";
    el.innerHTML = svg;
    Object.assign(el.style, {
      position: "fixed",
      left: "0px",
      top: "0px",
      zIndex: "999999",
      pointerEvents: "none",
      transformOrigin: "5px 3px",
      willChange: "transform",
      opacity: "0",
    });
    document.body.appendChild(el);
  }, MACOS_CURSOR_SVG);

  let cursorX = stageBox.x + stageBox.width * 0.72;
  let cursorY = stageBox.y + stageBox.height * 0.82;
  let cursorPressed = false;

  async function syncCursor(x, y, pressed = cursorPressed, visible = true) {
    cursorX = x;
    cursorY = y;
    cursorPressed = pressed;
    await page.mouse.move(x, y);
    await page.evaluate(
      ({ cx, cy, down, vis }) => {
        const el = document.getElementById("__studio_cursor");
        if (!el) return;
        el.style.opacity = vis ? "1" : "0";
        el.style.transform = `translate3d(${cx - 5}px, ${cy - 3}px, 0) scale(${down ? 0.88 : 1})`;
      },
      { cx: x, cy: y, down: pressed, vis: visible }
    );
  }

  const ffmpeg = spawn(
    FFMPEG_PATH,
    [
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      String(OUTPUT_FPS),
      "-vcodec",
      "png",
      "-i",
      "-",
      "-vf",
      "scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "15",
      "-pix_fmt",
      "yuv420p",
      // HD players read untagged video as BT.709, so say it and mean it
      "-colorspace",
      "bt709",
      "-color_primaries",
      "bt709",
      "-color_trc",
      "bt709",
      "-movflags",
      "+faststart",
      outPath,
    ],
    { stdio: ["pipe", "ignore", "pipe"] }
  );

  let ffmpegStderr = "";
  ffmpeg.stderr.on("data", (chunk) => {
    ffmpegStderr += chunk.toString();
  });

  let frameCount = 0;
  let nextFrameDeadline = performance.now();
  let lastFrame = null;
  let stillFrames = 0;
  let lastCursor = "";

  async function captureFrame() {
    let moved = true;
    if (useManualClock) {
      moved =
        (await page.evaluate(() => window.__stepStudioFrame?.(1000 / 60))) !==
        false;
    } else {
      const now = performance.now();
      const wait = nextFrameDeadline - now;
      if (wait > 2) {
        await new Promise((r) => setTimeout(r, wait));
      }
    }
    // Once nothing has moved for three frames, the picture can't change
    const cursor = `${cursorX},${cursorY},${cursorPressed}`;
    stillFrames = moved || cursor !== lastCursor ? 0 : stillFrames + 1;
    lastCursor = cursor;
    if (stillFrames <= 3 || !lastFrame) {
      const { data } = await cdp.send("Page.captureScreenshot", {
        format: "png",
        clip: captureClip,
        optimizeForSpeed: Boolean(FRAME_CLOCK_DAYS[slug]),
      });
      lastFrame = Buffer.from(data, "base64");
    }
    const buf = lastFrame;
    if (!ffmpeg.stdin.write(buf)) {
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
    frameCount += 1;
    nextFrameDeadline = performance.now() + WALL_FRAME_MS;
  }

  async function hold(seconds) {
    const frames = Math.round(seconds * OUTPUT_FPS);
    for (let i = 0; i < frames; i += 1) {
      await captureFrame();
    }
  }

  async function glideTo(targetX, targetY, seconds, pressed = false) {
    const startX = cursorX;
    const startY = cursorY;
    const frames = Math.max(1, Math.round(seconds * OUTPUT_FPS));
    for (let i = 1; i <= frames; i += 1) {
      const t = easeInOutCubic(i / frames);
      await syncCursor(
        lerp(startX, targetX, t),
        lerp(startY, targetY, t),
        pressed,
        true
      );
      await captureFrame();
    }
  }

  async function clickHere() {
    await page.mouse.down();
    await syncCursor(cursorX, cursorY, true, true);
    await hold(0.08);
    await page.mouse.up();
    await syncCursor(cursorX, cursorY, false, true);
    await hold(0.06);
  }

  console.log(`Recording ${slug} @ 60fps (1920x1080, ${theme} mode)...`);
  nextFrameDeadline = performance.now();

  await runChoreography({
    page,
    stageBox,
    hold,
    glideTo,
    clickHere,
    syncCursor,
    theme,
  });

  ffmpeg.stdin.end();
  const exitCode = await new Promise((resolve) => ffmpeg.on("close", resolve));
  await browser.close();

  if (exitCode !== 0) {
    console.error("ffmpeg failed:\n", ffmpegStderr);
    process.exit(1);
  }

  const stat = fs.statSync(outPath);
  console.log(
    `Saved ${outPath} (${frameCount} frames, ${(frameCount / OUTPUT_FPS).toFixed(2)}s @ 60fps, ${(stat.size / (1024 * 1024)).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

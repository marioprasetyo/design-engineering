#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const CHROME_PATH =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FFMPEG_PATH = "/opt/homebrew/bin/ffmpeg";
const BASE_URL = process.env.LAB_URL || "http://localhost:3000";

function parseArgs(argv) {
  const args = { slug: "nested-radius-lab", theme: "light", out: "" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--theme" && argv[i + 1]) {
      args.theme = argv[i + 1];
      i += 1;
    } else if (token === "--out" && argv[i + 1]) {
      args.out = argv[i + 1];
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

async function main() {
  const { slug, theme, out } = parseArgs(process.argv.slice(2));
  const recordingsDir = path.join(process.cwd(), "recordings");
  fs.mkdirSync(recordingsDir, { recursive: true });

  const outPath =
    out || path.join(recordingsDir, `${slug}-${theme}.mp4`);

  // Slow-mo 0.25x capture at 15fps wall-clock => exact 60fps real-time playback!
  const OUTPUT_FPS = 60;
  const SLOWMO_FACTOR = 4;
  const WALL_FRAME_MS = (1000 / OUTPUT_FPS) * SLOWMO_FACTOR; // 66.67ms per frame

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
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

  await page.goto(`${BASE_URL}/lab/${slug}`, { waitUntil: "networkidle" });
  await page.evaluate(async (desiredTheme) => {
    await document.fonts.ready;
    document.documentElement.classList.toggle("dark", desiredTheme === "dark");
    // Hide Next.js dev badge and slow-mo indicator during capture
    const style = document.createElement("style");
    style.textContent = `
      nextjs-portal, [data-nextjs-toast], [data-capture-hide="true"] { display: none !important; }
      * { cursor: none !important; }
    `;
    document.head.appendChild(style);
  }, theme);

  // Enable 0.25x slow-mo (M) and Clean Capture Mode (C)
  await page.keyboard.press("m");
  await page.keyboard.press("c");
  await page.waitForTimeout(300);

  // Measure the exact 16:9 stage rectangle
  const stageBox = await page
    .locator('[aria-label="16:9 interactive recording stage"]')
    .boundingBox();
  if (!stageBox) {
    throw new Error("Could not locate 16:9 recording stage.");
  }

  // Inject crisp macOS cursor overlay inside the page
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
  let cursorVisible = false;

  async function syncCursor(x, y, pressed = cursorPressed, visible = true) {
    cursorX = x;
    cursorY = y;
    cursorPressed = pressed;
    cursorVisible = visible;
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

  // Spawn ffmpeg piping PNG frames straight into H.264 1920x1080 60fps MP4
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
      "scale=1920:1080:flags=lanczos",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "15",
      "-pix_fmt",
      "yuv420p",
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

  async function captureFrame() {
    const now = performance.now();
    const wait = nextFrameDeadline - now;
    if (wait > 2) {
      await new Promise((r) => setTimeout(r, wait));
    }
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "png",
      clip: {
        x: stageBox.x,
        y: stageBox.y,
        width: stageBox.width,
        height: stageBox.height,
        scale: 2,
      },
    });
    const buf = Buffer.from(data, "base64");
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
      await syncCursor(lerp(startX, targetX, t), lerp(startY, targetY, t), pressed, true);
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

  // Locate interactive controls for Day 001 (nested-radius-lab)
  const sameTab = await page.getByRole("tab", { name: "Same radius" }).boundingBox();
  const concentricTab = await page.getByRole("tab", { name: "Concentric" }).boundingBox();
  const cornerHandle = await page
    .locator('button[title="Drag corner to adjust radius"]')
    .boundingBox();
  const paddingSlider = await page
    .locator('input[type="range"]')
    .nth(1)
    .boundingBox();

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

  // Padding slider math: min=6, max=22, initial=12 => t=(12-6)/16 = 0.375
  const padY = paddingSlider.y + paddingSlider.height / 2;
  const padXFor = (val) =>
    paddingSlider.x + 7 + ((val - 6) / 16) * (paddingSlider.width - 14);

  console.log(`Recording 9.6s @ 60fps (1920x1080, ${theme} mode)...`);
  nextFrameDeadline = performance.now();

  // 0.0s -> 0.6s: Calm resting hero shot
  await hold(0.55);

  // 0.55s -> 1.15s: Cursor enters smoothly to "Same radius"
  await syncCursor(stageBox.x + stageBox.width * 0.72, stageBox.y + stageBox.height * 0.85, false, true);
  await glideTo(samePt.x, samePt.y, 0.55);

  // 1.15s -> 2.45s: Click "Same radius" -> show +41% corner bulge clearly
  await clickHere();
  await hold(1.15);

  // 2.45s -> 3.65s: Glide & click "Concentric" -> corners snap parallel (0% drift)
  await glideTo(concentricPt.x, concentricPt.y, 0.35);
  await clickHere();
  await hold(0.8);

  // 3.65s -> 6.55s: Glide to Figma corner handle & drag radius smoothly (30 -> 44 -> 16 -> 30)
  await glideTo(cornerPt.x, cornerPt.y, 0.5);
  await page.mouse.down();
  await syncCursor(cornerPt.x, cornerPt.y, true, true);
  await hold(0.06);
  // Drag outward to 44 (+14px along diagonal)
  await glideTo(cornerPt.x + 15, cornerPt.y + 15, 0.65, true);
  await hold(0.18);
  // Drag inward to 16 (-14px along diagonal)
  await glideTo(cornerPt.x - 14, cornerPt.y - 14, 0.75, true);
  await hold(0.18);
  // Return cleanly to 30
  await glideTo(cornerPt.x, cornerPt.y, 0.55, true);
  await page.mouse.up();
  await syncCursor(cornerPt.x, cornerPt.y, false, true);
  await hold(0.15);

  // 6.55s -> 8.85s: Glide to Padding slider & scrub (12 -> 21 -> 12)
  await glideTo(padXFor(12), padY, 0.45);
  await page.mouse.down();
  await syncCursor(padXFor(12), padY, true, true);
  await glideTo(padXFor(21), padY, 0.7, true);
  await hold(0.25);
  await glideTo(padXFor(12), padY, 0.65, true);
  await page.mouse.up();
  await syncCursor(padXFor(12), padY, false, true);

  // 8.85s -> 9.6s: Glide cursor away calmly & settle for seamless loop
  await glideTo(stageBox.x + stageBox.width * 0.78, stageBox.y + stageBox.height * 0.86, 0.45);
  await hold(0.45);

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

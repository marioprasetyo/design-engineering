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
  await syncCursor(stageBox.x + stageBox.width * 0.72, stageBox.y + stageBox.height * 0.85, false, true);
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

  await glideTo(stageBox.x + stageBox.width * 0.78, stageBox.y + stageBox.height * 0.86, 0.45);
  await hold(0.45);
}

async function choreographElasticBottomSheet({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const sheet = await page
    .locator('section[aria-label="Share options bottom sheet"]')
    .boundingBox();
  const reopenBtn = await page
    .getByRole("button", { name: "Open share sheet" })
    .boundingBox();
  if (!sheet || !reopenBtn) {
    throw new Error("Could not locate Elastic bottom sheet controls.");
  }

  const grabPt = { x: sheet.x + sheet.width / 2, y: sheet.y + 18 };
  const reopenPt = {
    x: reopenBtn.x + reopenBtn.width / 2,
    y: reopenBtn.y + reopenBtn.height / 2,
  };

  await hold(0.5);
  await syncCursor(
    stageBox.x + stageBox.width * 0.78,
    stageBox.y + stageBox.height * 0.84,
    false,
    true
  );

  // Pull upward to show elastic rubber-band resistance
  await glideTo(grabPt.x, grabPt.y, 0.45);
  await page.mouse.down();
  await syncCursor(grabPt.x, grabPt.y, true, true);
  await glideTo(grabPt.x, grabPt.y - 68, 0.55, true);
  await hold(0.18);
  await page.mouse.up();
  await syncCursor(grabPt.x, grabPt.y - 68, false, true);
  await hold(0.6);

  // Drag down to Peek detent
  await glideTo(grabPt.x, grabPt.y, 0.35);
  await page.mouse.down();
  await syncCursor(grabPt.x, grabPt.y, true, true);
  await glideTo(grabPt.x, grabPt.y + 120, 0.7, true);
  await page.mouse.up();
  await syncCursor(grabPt.x, grabPt.y + 120, false, true);
  await hold(0.7);

  // Grab again and pull all the way down to dismiss -> backdrop scales to 1.0
  await page.mouse.down();
  await syncCursor(grabPt.x, grabPt.y + 120, true, true);
  await glideTo(grabPt.x, grabPt.y + 270, 0.65, true);
  await page.mouse.up();
  await syncCursor(grabPt.x, grabPt.y + 270, false, true);
  await hold(0.8);

  // Tap Open share sheet button (zero-bounce programmatic open)
  await glideTo(reopenPt.x, reopenPt.y, 0.4);
  await clickHere();
  await glideTo(
    stageBox.x + stageBox.width * 0.82,
    stageBox.y + stageBox.height * 0.84,
    0.45
  );
  await hold(0.8);
}

async function choreographDragToReorder({
  page,
  stageBox,
  hold,
  glideTo,
  syncCursor,
}) {
  const row3 = await page.locator("li#warm-stone").boundingBox();
  const row1 = await page.locator("li#terracotta").boundingBox();
  const row4 = await page.locator("li#quiet-grid").boundingBox();
  if (!row3 || !row1 || !row4) {
    throw new Error("Could not locate Drag-to-reorder rows.");
  }

  const center = (b) => ({ x: b.x + b.width * 0.42, y: b.y + b.height / 2 });
  const pt3 = center(row3);
  const pt1 = center(row1);
  const pt4 = center(row4);

  await hold(0.55);
  await syncCursor(
    stageBox.x + stageBox.width * 0.8,
    stageBox.y + stageBox.height * 0.85,
    false,
    true
  );

  // Lift "Warm Stone" (#03) and drag cleanly to slot #01
  await glideTo(pt3.x, pt3.y, 0.5);
  await page.mouse.down();
  await syncCursor(pt3.x, pt3.y, true, true);
  await hold(0.12);
  await glideTo(pt1.x, pt1.y - 6, 1.1, true);
  await hold(0.25);
  await page.mouse.up();
  await syncCursor(pt1.x, pt1.y - 6, false, true);
  await hold(0.85);

  // Lift "Terracotta Noon" (now #02) and glide down to #04
  const movedRow = await page.locator("li#terracotta").boundingBox();
  if (movedRow) {
    const movedPt = center(movedRow);
    await glideTo(movedPt.x, movedPt.y, 0.4);
    await page.mouse.down();
    await syncCursor(movedPt.x, movedPt.y, true, true);
    await hold(0.1);
    await glideTo(pt4.x, pt4.y + 4, 1.1, true);
    await hold(0.2);
    await page.mouse.up();
    await syncCursor(pt4.x, pt4.y + 4, false, true);
  }

  await glideTo(
    stageBox.x + stageBox.width * 0.82,
    stageBox.y + stageBox.height * 0.86,
    0.5
  );
  await hold(0.75);
}

async function choreographMagneticToolbar({
  page,
  stageBox,
  hold,
  glideTo,
  clickHere,
  syncCursor,
}) {
  const toolbar = await page
    .getByRole("toolbar", { name: "Canvas tools" })
    .boundingBox();
  if (!toolbar) {
    throw new Error("Could not locate Magnetic toolbar.");
  }

  const y = toolbar.y + toolbar.height / 2;
  const xAt = (ratio) => toolbar.x + 28 + ratio * (toolbar.width - 56);

  await hold(0.5);
  await syncCursor(
    stageBox.x + stageBox.width * 0.22,
    stageBox.y + stageBox.height * 0.84,
    false,
    true
  );

  // Sweep left -> right across the dock showing continuous spring magnification
  await glideTo(xAt(0.02), y, 0.45);
  await glideTo(xAt(0.34), y, 0.85);
  await clickHere(); // Type
  await hold(0.45);

  await glideTo(xAt(0.66), y, 0.85);
  await clickHere(); // Grid
  await hold(0.45);

  await glideTo(xAt(0.84), y, 0.65);
  await clickHere(); // Comment
  await hold(0.65);

  // Glide smoothly back to Select and exit dock cleanly
  await glideTo(xAt(0.02), y, 1.05);
  await clickHere();
  await glideTo(
    stageBox.x + stageBox.width * 0.8,
    stageBox.y + stageBox.height * 0.86,
    0.55
  );
  await hold(0.65);
}

const CHOREOGRAPHIES = {
  "nested-radius-lab": choreographNestedRadius,
  "elastic-bottom-sheet": choreographElasticBottomSheet,
  "drag-to-reorder": choreographDragToReorder,
  "magnetic-toolbar": choreographMagneticToolbar,
};

async function main() {
  const { slug, theme, out } = parseArgs(process.argv.slice(2));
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
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);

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

  // Enable 0.25x slow-mo (M) and Clean Capture Mode (C)
  await page.keyboard.press("m");
  await page.keyboard.press("c");
  await page.waitForTimeout(300);

  const stageBox = await page
    .locator('[aria-label="16:9 interactive recording stage"]')
    .boundingBox();
  if (!stageBox) {
    throw new Error("Could not locate 16:9 recording stage.");
  }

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

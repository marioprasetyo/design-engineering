import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "005",
  slug: "hanabi-composer",
  title: "/hanabi-composer",
  summary:
    "Centered floating app composer with a left-to-right sunset into night, a 00:00 Japanese Hanabi barrage writing Happy New Year 2027 in golden sparks, and sunrise back to daylight.",
  date: "2026-12-31",
  category: "interaction",
  defaultBackdrop: "light",
  snippet: {
    label: "Sunset Arc + ClearRect Hanabi",
    language: "ts",
    code: `// Full wipe every frame: mathematically eliminates 8-bit alpha ghosting
ctx.globalCompositeOperation = "source-over";
ctx.clearRect(0, 0, w, h);

// Left-to-right solar arc behind the centered composer horizon
const t = easeInOutCubic(Math.min(1, p / 0.88));
const sunX = lerp(morningX, rightAnchorX, t);
const inv = 1 - t;
const sunY = inv * inv * morningY + 2 * inv * t * (zenithY - 12) + t * t * (horizonY + 34);

// Spark-written "Happy New Year 2027" + 5 Hanabi varieties (kamuro, ring, senrin, botan, palm)
ctx.globalCompositeOperation = "lighter";`,
  },
};

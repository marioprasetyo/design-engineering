import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "005",
  slug: "hanabi-composer",
  title: "Hanabi 2027 composer",
  summary:
    "Minimal UI composer crowned with champagne-gold Japanese hanabi physics, weeping-willow drag, and reflected top-seam glint.",
  category: "interaction",
  date: "2026-12-31",
  defaultBackdrop: "dark",
  snippet: {
    label: "Hanabi ember physics",
    language: "ts",
    code: `// Kamuro (weeping willow) spark step — zero React setState inside rAF
const drag = Math.pow(0.964, step);
spark.vx *= drag;
spark.vy = spark.vy * drag + 0.032 * step;
spark.x += spark.vx * step;
spark.y += spark.vy * step;

// Soft persistence without dark background smear
ctx.globalCompositeOperation = "destination-out";
ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
ctx.fillRect(0, 0, width, height);
ctx.globalCompositeOperation = "lighter";`,
  },
};

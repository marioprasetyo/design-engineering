import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "003",
  slug: "scrubbable-filmstrip",
  title: "Scrubbable filmstrip",
  summary:
    "Scrub horizontally across a media card with spring-magnified timeline ticks, floating preview frame, and live timecode.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Distance-weighted tick magnification",
    language: "tsx",
    code: `// Gaussian falloff makes timeline ticks lift smoothly under the pointer
const distance = Math.abs(tickRatio - activeRatio);
const lift = Math.exp(-Math.pow(distance / 0.085, 2));
const height = 10 + lift * 16; // 10px resting -> 26px peak`,
  },
};

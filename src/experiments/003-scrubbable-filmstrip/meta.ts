import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "003",
  slug: "scrubbable-filmstrip",
  title: "Scrubbable filmstrip",
  summary:
    "Frame-accurate video scrubber with Gaussian-magnifying timeline ticks and a live synchronized hover preview.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Gaussian tick magnification + video seek",
    language: "tsx",
    code: `// Distance-weighted Gaussian falloff lifts ticks under the playhead
const distance = Math.abs(tickRatio - activeRatio);
const lift = Math.exp(-Math.pow(distance / 0.085, 2));
const height = Math.round(baseHeight + lift * 16);

// Seek video frame directly on drag
videoRef.current.currentTime = ratio * duration;`,
  },
};

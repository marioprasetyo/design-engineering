import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "001",
  slug: "nested-radius-lab",
  title: "Optical nested border radius",
  summary:
    "When a rounded card sits inside a padded container, reusing the same radius pinches the corners. Subtract padding from outer radius so both arcs share one center.",
  category: "system",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Concentric radius token formula",
    language: "css",
    code: `.card-outer {
  --r-outer: 28px;
  --pad: 12px;
  border-radius: var(--r-outer);
  padding: var(--pad);
}

.card-inner {
  /* Same center of curvature -> even visual gap */
  border-radius: max(0px, calc(var(--r-outer) - var(--pad)));
}`,
  },
};

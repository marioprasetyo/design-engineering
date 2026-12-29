import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "001",
  slug: "nested-radius-lab",
  title: "Optical nested radius",
  summary: "Subtract padding from outer radius so nested corners stay parallel.",
  category: "system",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "CSS formula",
    language: "css",
    code: `.card-outer {
  --r-outer: 24px;
  --pad: 16px;
  border-radius: var(--r-outer);
  padding: var(--pad);
}

.card-inner {
  border-radius: max(0px, calc(var(--r-outer) - var(--pad)));
}`,
  },
};

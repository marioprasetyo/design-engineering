import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "004",
  slug: "optical-rag",
  title: "Optical rag typesetting",
  summary:
    "Set a calm right edge on paragraphs with bounded micro-tracking (±0.02em), non-breaking ties, and text-wrap: pretty—without changing a single word.",
  category: "tip",
  date: "2026-12-30",
  defaultBackdrop: "light",
  video: {
    light: "/videos/optical-rag-light.mp4",
    dark: "/videos/optical-rag-dark.mp4",
  },
  snippet: {
    label: "Optical rag CSS",
    language: "css",
    code: `/* Fluid body paragraphs: prevent widows & smooth the right edge */
p {
  text-wrap: pretty;
}

/* Short headings (<= 4 lines): equalize line lengths */
h1, h2, h3 {
  text-wrap: balance;
}

/* Fixed-width desktop columns: optional micro-tracking within ±0.02em */
.rag-line {
  letter-spacing: clamp(-0.02em, var(--track, 0em), 0.02em);
  word-spacing: clamp(-0.05em, var(--space, 0em), 0.05em);
}`,
  },
};

import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "004",
  slug: "text-wrap-balance",
  title: "Balanced text wrap",
  summary:
    "Use text-wrap: balance on headings and pretty on paragraphs to eliminate awkward single-word orphans.",
  category: "tip",
  date: "2026-12-30",
  defaultBackdrop: "light",
  snippet: {
    label: "Text wrap CSS",
    language: "css",
    code: `/* Equalize line lengths on headings (up to ~6 lines) */
h1, h2, h3 {
  text-wrap: balance;
}

/* Prevent single-word orphans on body paragraphs */
p {
  text-wrap: pretty;
}`,
  },
};

import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "003",
  slug: "tabular-nums-race",
  title: "Tabular numbers",
  summary:
    "Lock digit widths with tabular-nums so live timers, prices, and counters never jitter horizontally.",
  category: "tip",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Tabular figures CSS",
    language: "css",
    code: `/* Keep proportional numerals in prose; lock digit width on changing figures */
.counter,
.timer,
.price-column {
  font-variant-numeric: tabular-nums;
}`,
  },
};

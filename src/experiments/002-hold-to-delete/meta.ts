import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "002",
  slug: "hold-to-delete",
  title: "Hold to delete",
  summary:
    "Destructive hold-to-confirm button with clip-path progress sweep, interruptible release, and instant undo.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Clip-path hold overlay",
    language: "css",
    code: `.hold-btn {
  position: relative;
  overflow: hidden;
  transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.hold-btn[data-holding="true"] {
  transform: scale(0.97);
}

/* Inverted fill sweeps cleanly without duplicating layout */
.hold-btn-fill {
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc((1 - var(--progress)) * 100%) 0 0);
}`,
  },
};

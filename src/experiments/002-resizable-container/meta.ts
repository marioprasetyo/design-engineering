import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "002",
  slug: "resizable-container",
  title: "Resizable container",
  summary:
    "Drag a live container edge to watch navigation, media, and cards adapt cleanly across container-width breakpoints.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Container query breakpoints",
    language: "css",
    code: `.adaptive-shell {
  container-type: inline-size;
  container-name: shell;
}

@container shell (max-width: 560px) {
  .shell-grid { grid-template-columns: 1fr; }
}

@container shell (max-width: 390px) {
  .shell-cards { grid-template-columns: 1fr; }
}`,
  },
};

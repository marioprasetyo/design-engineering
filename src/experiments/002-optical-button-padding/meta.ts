import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "002",
  slug: "optical-button-padding",
  title: "Optical button padding",
  summary:
    "Trim 2–4px on the icon side so icon-plus-label buttons read optically centered.",
  category: "system",
  date: "2026-12-29",
  defaultBackdrop: "light",
  video: {
    light: "/videos/optical-button-padding-light.mp4",
    dark: "/videos/optical-button-padding-dark.mp4",
  },
  snippet: {
    label: "Optical padding CSS",
    language: "css",
    code: `.btn {
  padding-inline: 16px;
}

/* Leading icon: tighten leading edge by 4px */
.btn-leading-icon {
  padding-inline-start: 12px;
  padding-inline-end: 16px;
}

/* Play triangle: nudge 1.5px toward its tip */
.icon-play {
  transform: translateX(1.5px);
}`,
  },
};

import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "007",
  slug: "kill-ai-slop",
  title: "/kill-ai-slop",
  summary:
    "One bakery screen, cleaned in six passes. Same numbers, fewer boxes, and every gap has a reason.",
  category: "system",
  date: "2027-01-02",
  defaultBackdrop: "light",
  video: {
    light: "/videos/kill-ai-slop-light.mp4",
    dark: "/videos/kill-ai-slop-dark.mp4",
  },
  snippet: {
    label: "Close means related",
    language: "css",
    code: `/* Six gaps. Ask how two things are related, then take that one */
:root {
  --fact: 2px;      /* a name and its detail */
  --label: 4px;     /* a label and its field */
  --neighbor: 8px;  /* buttons, chips, bars */
  --group: 16px;
  --section: 24px;
  --region: 40px;   /* parts of the page */
}

/* One warm gray and one orange, in steps. Each step has a job */
:root {
  --neutral-0: #fbfaf8;
  --neutral-50: #f4f2ef;
  --neutral-100: #edebe8;
  --neutral-600: #605e5b;
  --neutral-950: #111110;
  --primary-200: #ffccba;  /* pale squares in the bar */
  --primary-500: #e8622a;  /* the busiest hour */
  --primary-700: #a43e10;  /* orange words */
}

/* Two sides. The chart keeps its own place under the number,
   so a busy day can't push a bar into the words */
.page {
  display: grid;
  grid-template:
    "total items" auto
    "chart items" minmax(0, 1fr) / 2fr 1fr;
  background: var(--neutral-100);
}

/* A white ground for the items, edge to edge. No line, no shadow */
.items {
  display: grid;
  grid-auto-rows: 1fr;
  gap: var(--neighbor);
  padding: var(--section);
  background: var(--neutral-0);
}
.item  {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--fact) var(--neighbor);
  padding: var(--neighbor) var(--group);
  background: var(--neutral-50);
}

/* One thing first: large, not bold */
.total { font-size: 128px; font-weight: 400; line-height: 0.86; }`,
  },
};

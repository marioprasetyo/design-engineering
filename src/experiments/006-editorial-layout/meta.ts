import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "006",
  slug: "editorial-layout",
  title: "/editorial-layout",
  summary:
    "One article in thirteen layouts. The words and photos stay the same, and only their place on a 12-column grid changes.",
  date: "2027-01-01",
  category: "system",
  defaultBackdrop: "light",
  video: {
    light: "/videos/editorial-layout-light.mp4",
    dark: "/videos/editorial-layout-dark.mp4",
  },
  snippet: {
    label: "Staggered headline grid",
    language: "css",
    code: `.page {
  --display: 12.2cqi;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: 1.6cqi;
  padding: 3.2cqi;
}

/* --x is the column, --w the width, --y the drop */
.piece {
  grid-row: 1;
  grid-column: var(--x) / span var(--w);
  align-self: start;
  margin-block-start: var(--y, 0);
}

/* Each line starts on another column */
.line-1 { --x: 1; --w: 6; }
.line-2 { --x: 4; --w: 6; --y: calc(var(--display) * 0.9); }
.line-3 { --x: 7; --w: 6; --y: calc(var(--display) * 1.8); }

/* The photo ends one gap before line 2 begins */
.photo-tall { --x: 1; --w: 3; align-self: end; }`,
  },
};

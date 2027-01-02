import { fade, filled } from "./bayer";
import { HOURS, PRODUCTS } from "./data";

const MOST = Math.max(...HOURS.map((h) => h.sales));

/** Squares on a grid, as short lines: `up` counts from the foot. */
function squares(left: number, foot: number, step: number, size: number) {
  return (column: number, up: number) =>
    `M${left + column * step} ${foot - up * step - size / 2}h${size}`;
}

/** The day: nine bars of four squares across. */
const day = { lit: "", accent: "", soft: "" };
HOURS.forEach((h, i) => {
  const put = squares(28 + i * 31, 238, 7, 5);
  const lit = Math.round((h.sales / MOST) * 17);
  for (let up = 0; up < lit; up++) {
    for (let column = 0; column < 4; column++) {
      if (h.sales !== MOST) day.lit += put(column, up);
      else {
        const full = filled(fade(1 - (up + 1) / lit), column, lit - 1 - up);
        day[full ? "accent" : "soft"] += put(column, up);
      }
    }
  }
});

/** The same hours for each item, in its card. */
const items = { lit: "", accent: "" };
PRODUCTS.forEach((p, row) => {
  const put = squares(418, 57 + row * 47, 4, 3);
  p.hourly.forEach((sold, i) => {
    const lit = Math.round((sold / Math.max(...p.hourly)) * 6);
    for (let up = 0; up < lit; up++) {
      items[HOURS[i].sales === MOST ? "accent" : "lit"] += put(i, up);
    }
  });
});

/** A few squares on the white, between and beside the cards, rising low toward the far corner. */
const ground = { accent: "", soft: "" };
/** A random share for a square. Whole numbers only, so the server and every browser draw the same. */
const some = (x: number, y: number, kind: number) => {
  let n = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(kind + 1, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
for (let x = 344; x < 480; x += 4) {
  for (let y = 22; y < 270; y += 5) {
    const light = 1 - (480 - x) / 135 - (270 - y) / 66 + (some(x, y, 0) - 0.5) * 0.18;
    if (some(x, y, 1) + 0.02 > light * 2.4) continue;
    ground[some(x, y, 2) < 0.35 + light * 0.4 ? "accent" : "soft"] += `M${x + 0.5} ${y}h3`;
  }
}

/** The gray breaks up into the white around the line between the two sides. */
const edge = { white: "", gray: "" };
for (let column = 0; column < 10; column++) {
  for (let row = 0; row < 90; row++) {
    const on = filled(1 - (column + 0.5) / 10, column, row);
    if (on === column < 5) continue;
    edge[on ? "gray" : "white"] += `M${309 + column * 3} ${row * 3 + 1.5}h3`;
  }
}

/** Adaptive Light/Dark 16:9 cover for Day 007: one number, one chart, and the items on their own side. */
export default function KillAiSlopThumbnail() {
  return (
    <div className="h-full w-full overflow-hidden bg-[#edebe8] text-[#b0ada9] [.dark_&]:bg-[#111110] [.dark_&]:text-[#605e5b]">
      <svg viewBox="0 0 480 270" className="h-full w-full" aria-hidden="true">
        <text
          x="23"
          y="87"
          fontFamily="Switzer, var(--font-sans)"
          fontSize="76"
          letterSpacing="-3.6"
          fill="var(--color-thumb-text)"
        >
          $1,342
        </text>
        <g strokeWidth="5">
          <path d={day.lit} stroke="currentColor" />
          <path d={day.accent} stroke="#e8622a" />
          <path d={day.soft} className="stroke-[#ffccba] [.dark_&]:stroke-[#58230e]" />
        </g>
        <rect x="324" width="156" height="270" className="fill-[#fbfaf8] [.dark_&]:fill-[#1a1a19]" />
        <g strokeWidth="3">
          <path d={edge.white} className="stroke-[#fbfaf8] [.dark_&]:stroke-[#1a1a19]" />
          <path d={edge.gray} className="stroke-[#edebe8] [.dark_&]:stroke-[#111110]" />
        </g>
        <g strokeWidth="3">
          <path d={ground.accent} stroke="#e8622a" />
          <path d={ground.soft} className="stroke-[#ffccba] [.dark_&]:stroke-[#58230e]" />
        </g>
        {PRODUCTS.map((p, i) => (
          <rect
            key={p.id}
            x="344"
            y={20 + i * 47}
            width="116"
            height="42"
            className="fill-[#f4f2ef] [.dark_&]:fill-[#252524]"
          />
        ))}
        <g strokeWidth="3">
          <path d={items.lit} stroke="currentColor" />
          <path d={items.accent} stroke="#e8622a" />
        </g>
      </svg>
    </div>
  );
}

/** The order in which an 8 by 8 block of squares fills up (Bayer). */
const ORDER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14,
  46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19,
  59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29,
  53, 21,
];

/** Whether the square at this column and row is on, for an amount of ink from 0 to 1. */
export const filled = (ink: number, column: number, row: number) =>
  ink * 64 > ORDER[(row % 8) * 8 + (column % 8)] + 0.5;

/** How bright a bar is, from above 1 at its top, where no square fades, to its foot. */
export const fade = (down: number) => 1.25 - 0.8 * down;

/** A number from 0 to 1 that belongs to one square. */
const own = (column: number, row: number, seed: number) => {
  const n = Math.sin(column * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

/**
 * How bright one square is now, from 0 to 1. Each fades and comes back in its own time,
 * between 2.5 and 6 seconds, and the brighter its place, the longer it stays bright.
 */
export function glow(bright: number, column: number, row: number, time: number) {
  const turn = time / (2.5 + 3.5 * own(column, row, 1)) + own(column, row, 2);
  const t = Math.min(1, Math.max(0, (bright - 0.5 - 0.5 * Math.sin(turn * Math.PI * 2)) / 0.4 + 0.5));
  return t * t * (3 - 2 * t);
}

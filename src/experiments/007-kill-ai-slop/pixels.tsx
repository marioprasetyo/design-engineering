"use client";

import { useLayoutEffect, useRef } from "react";
import { fade, glow } from "./bayer";
import { useRun } from "./run";

/** How much of one step the square takes. The rest is the gap to the next one. */
export const INK = 0.68;

const STILL = { calm: true, timeScale: 1 };

/**
 * A bar chart made of small squares on one grid.
 * The CSS of its box sets the rest: font-size is the size of one step, column-gap the space
 * between two bars, scroll-padding-top the room for an amount, and --lit, --accent and --accent-soft the colors.
 */
export function Pixels({
  shares,
  at,
  className,
  part,
  order,
  run,
}: {
  shares: number[];
  at: number;
  className: string;
  /** Its name in the motion. Without one, it moves bar by bar. */
  part?: string;
  order?: number;
  /** Lets the squares of the bar at hand fade and come back. */
  run?: { calm: boolean; timeScale: number };
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const paint = useRef<(() => void) | null>(null);
  const time = useRun(ref, paint, run ?? STILL);

  useLayoutEffect(() => {
    const box = ref.current;
    const canvas = box?.querySelector("canvas");
    const pen = canvas?.getContext("2d");
    if (!box || !canvas || !pen) return;

    // The bar at hand, again and again while its squares fade
    let bar: (() => void) | null = null;

    const draw = () => {
      const css = getComputedStyle(box);
      const dpr = window.devicePixelRatio || 1;
      const read = (name: string) => css.getPropertyValue(name).trim();
      const [accent, soft, gray] = [read("--accent"), read("--accent-soft"), read("--lit")];
      const gap = (parseFloat(css.columnGap) || 0) * dpr;
      const label = (parseFloat(css.scrollPaddingTop) || 0) * dpr;
      const wanted = parseFloat(css.fontSize) * dpr;
      const width = Math.round(parseFloat(css.width) * dpr);
      const height = Math.round(parseFloat(css.height) * dpr);
      if (!width || !height) return;

      const slot = (width + gap) / shares.length;
      const across = gap ? Math.max(2, Math.round((slot - gap) / wanted)) : 1;
      // Whole screen pixels, so every square is the same and sharp
      const step = Math.max(
        2,
        Math.floor(gap ? (slot - gap) / (across - 1 + INK) : slot)
      );
      const square = Math.max(1, Math.round(step * INK));
      const rows = Math.floor((height - label + step - square) / step);

      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width / dpr}px`;
      canvas.style.height = `${height / dpr}px`;

      shares.forEach((share, i) => {
        const left = gap
          ? Math.round(i * slot)
          : width - (shares.length - i) * step + step - square;
        const lit = share > 0 ? Math.max(1, Math.round(share * rows)) : 0;
        const each = (paint: (column: number, down: number) => void) => {
          for (let up = 0; up < lit; up++) {
            for (let column = 0; column < across; column++) {
              paint(column, lit - 1 - up);
              pen.fillRect(left + column * step, height - up * step - square, square, square);
            }
          }
        };
        pen.fillStyle = i === at ? accent : gray;
        if (i !== at || !gap) return each(() => {});
        // Toward its foot, more and more squares fade into a quieter step of the same color
        bar = () => {
          pen.fillStyle = soft;
          each(() => {});
          pen.fillStyle = accent;
          each((column, down) => {
            pen.globalAlpha = glow(fade(down / lit), column, down, time.current);
          });
          pen.globalAlpha = 1;
        };
        bar();
      });

      // The amounts above the bars follow the same rows
      box.parentElement?.style.setProperty("--step", `${step / dpr}px`);
      box.parentElement?.style.setProperty("--rows", String(rows));
    };

    draw();
    paint.current = () => bar?.();
    const size = new ResizeObserver(draw);
    size.observe(box);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => {
      size.disconnect();
      theme.disconnect();
      paint.current = null;
    };
  }, [shares, at, time]);

  return (
    <span
      ref={ref}
      className={className}
      data-squares={part ? undefined : ""}
      data-part={part}
      data-order={order}
      aria-hidden="true"
    >
      <canvas />
    </span>
  );
}

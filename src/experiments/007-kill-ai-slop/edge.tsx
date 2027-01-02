"use client";

import { useLayoutEffect, useRef } from "react";
import { filled } from "./bayer";

/**
 * Where the gray side meets the white one: the gray breaks up into small squares.
 * It lies over the seam, half on each side, and runs along its longer side.
 * In its CSS, font-size is the size of one square. The colors are --day and --items.
 */
export function Edge({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    const canvas = box?.querySelector("canvas");
    const pen = canvas?.getContext("2d");
    if (!box || !canvas || !pen) return;

    const draw = () => {
      const css = getComputedStyle(box);
      const dpr = window.devicePixelRatio || 1;
      const width = Math.round(parseFloat(css.width) * dpr);
      const height = Math.round(parseFloat(css.height) * dpr);
      if (!width || !height) return;

      const upright = height > width;
      const [across, along] = upright ? [width, height] : [height, width];
      const square = Math.max(1, Math.round(parseFloat(css.fontSize) * dpr));
      const half = Math.max(1, Math.round(across / 2 / square));
      const seam = Math.round(across / 2);
      const gray = css.getPropertyValue("--day").trim();
      const white = css.getPropertyValue("--items").trim();

      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width / dpr}px`;
      canvas.style.height = `${height / dpr}px`;

      for (let i = 0; i < half * 2; i++) {
        const ink = 1 - (i + 0.5) / (half * 2);
        for (let j = 0; j * square < along; j++) {
          // White squares on the gray side, gray ones on the white side
          const on = filled(ink, i, j);
          if (on === i < half) continue;
          pen.fillStyle = on ? gray : white;
          const [x, y] = [seam + (i - half) * square, j * square];
          pen.fillRect(upright ? x : y, upright ? y : x, square, square);
        }
      }
    };

    draw();
    const size = new ResizeObserver(draw);
    size.observe(box);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    return () => {
      size.disconnect();
      theme.disconnect();
    };
  }, []);

  return (
    <span ref={ref} className={className} data-part="edge" data-layer="art" aria-hidden="true">
      <canvas />
    </span>
  );
}

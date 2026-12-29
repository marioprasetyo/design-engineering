"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 003 (Scrubbable filmstrip).
 */
export default function ScrubbableFilmstripThumbnail() {
  const uid = useId();
  const gridId = `scrub-grid-${uid}`;
  const fadeId = `scrub-fade-${uid}`;
  const maskId = `scrub-mask-${uid}`;

  const tickCount = 25;
  const activeRatio = 0.56;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--color-thumb-bg)]">
      <svg viewBox="0 0 480 270" className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern
            id={gridId}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="var(--color-thumb-grid)"
              strokeWidth="1"
            />
          </pattern>
          <radialGradient id={fadeId} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={maskId}>
            <rect width="480" height="270" fill={`url(#${fadeId})`} />
          </mask>
        </defs>

        <rect
          width="480"
          height="270"
          fill={`url(#${gridId})`}
          mask={`url(#${maskId})`}
        />

        {/* Floating magnified preview card */}
        <g transform="translate(216, 46)">
          <rect
            width="104"
            height="64"
            rx="12"
            fill="var(--color-thumb-outer-fill)"
            stroke="var(--color-thumb-outer-stroke)"
            strokeWidth="1.25"
          />
          <rect
            x="6"
            y="6"
            width="92"
            height="52"
            rx="7"
            fill="var(--color-thumb-inner-fill)"
            stroke="var(--color-thumb-inner-stroke)"
            strokeWidth="1"
          />
          <text
            x="14"
            y="49"
            fill="var(--color-thumb-text)"
            fontSize="9.5"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            00:13:10
          </text>
        </g>

        {/* Scrubber container */}
        <rect
          x="84"
          y="134"
          width="312"
          height="68"
          rx="14"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Magnified timeline ticks */}
        {Array.from({ length: tickCount }).map((_, i) => {
          const r = i / (tickCount - 1);
          const dist = Math.abs(r - activeRatio);
          const lift = Math.exp(-Math.pow(dist / 0.1, 2));
          const h = Math.round(12 + lift * 24);
          const x = 104 + r * 272;
          const isPeak = dist < 0.03;

          return (
            <rect
              key={i}
              x={x - 1.25}
              y={184 - h}
              width="2.5"
              height={h}
              rx="1.25"
              fill={
                isPeak
                  ? "var(--color-guide-line)"
                  : r <= activeRatio
                    ? "var(--color-thumb-text)"
                    : "var(--color-thumb-outer-stroke)"
              }
              opacity={isPeak ? 1 : r <= activeRatio ? 0.65 : 0.9}
            />
          );
        })}

        {/* Active playhead line */}
        <line
          x1={104 + activeRatio * 272}
          y1="112"
          x2={104 + activeRatio * 272}
          y2="188"
          stroke="var(--color-guide-line)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Bottom-left caption */}
        <text
          x="84"
          y="226"
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          scrub · preview · gaussian ticks
        </text>
      </svg>
    </div>
  );
}

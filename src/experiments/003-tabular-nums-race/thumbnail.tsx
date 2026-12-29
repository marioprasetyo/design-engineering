"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 003 (Tabular numbers).
 */
export default function TabularNumsThumbnail() {
  const uid = useId();
  const gridId = `tnum-grid-${uid}`;
  const fadeId = `tnum-fade-${uid}`;
  const maskId = `tnum-mask-${uid}`;

  const digits = ["0", "8", ":", "1", "4", ".", "9", "2"];
  const colW = 28;
  const startX = 128;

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

        {/* Centered card holding equal-width digit cells */}
        <rect
          x="96"
          y="64"
          width="288"
          height="104"
          rx="16"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Equal-width tabular column slots */}
        {digits.map((ch, idx) => {
          const x = startX + idx * colW;
          const isPunct = ch === ":" || ch === ".";
          return (
            <g key={idx}>
              <rect
                x={x}
                y="84"
                width={colW - 4}
                height="48"
                rx="6"
                fill={
                  isPunct ? "transparent" : "var(--color-thumb-inner-fill)"
                }
                stroke={
                  isPunct ? "transparent" : "var(--color-thumb-inner-stroke)"
                }
                strokeWidth="1"
              />
              {!isPunct && (
                <line
                  x1={x}
                  y1="72"
                  x2={x}
                  y2="144"
                  stroke="var(--color-guide-line)"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}
              <text
                x={x + (colW - 4) / 2}
                y="117"
                textAnchor="middle"
                fill="var(--color-thumb-text)"
                fontSize="24"
                fontWeight="500"
                fontFamily="var(--font-sans)"
              >
                {ch}
              </text>
            </g>
          );
        })}

        {/* Constant column width badge */}
        <g transform="translate(198, 42)">
          <rect
            width="84"
            height="18"
            rx="5"
            fill="var(--color-guide-line)"
          />
          <text
            x="42"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            fixed 1ch
          </text>
        </g>

        {/* Bottom-left specimen caption */}
        <text
          x="96"
          y="204"
          fill="var(--color-thumb-text)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="-0.015em"
          fontFamily="var(--font-sans)"
        >
          Zero horizontal jitter
        </text>
        <text
          x="96"
          y="222"
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          font-variant-numeric: tabular-nums
        </text>
      </svg>
    </div>
  );
}

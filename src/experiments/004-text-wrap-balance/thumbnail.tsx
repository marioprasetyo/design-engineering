"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 004 (Balanced text wrap).
 */
export default function TextWrapBalanceThumbnail() {
  const uid = useId();
  const gridId = `twb-grid-${uid}`;
  const fadeId = `twb-fade-${uid}`;
  const maskId = `twb-mask-${uid}`;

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

        {/* Centered editorial comparison card */}
        <rect
          x="104"
          y="58"
          width="272"
          height="112"
          rx="16"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Balanced line bars */}
        <rect
          x="128"
          y="84"
          width="196"
          height="12"
          rx="4"
          fill="var(--color-thumb-text)"
          fillOpacity="0.88"
        />
        <rect
          x="128"
          y="106"
          width="184"
          height="12"
          rx="4"
          fill="var(--color-thumb-text)"
          fillOpacity="0.88"
        />
        <rect
          x="128"
          y="128"
          width="176"
          height="12"
          rx="4"
          fill="var(--color-thumb-text)"
          fillOpacity="0.88"
        />

        {/* Right measure guide */}
        <line
          x1="336"
          y1="74"
          x2="336"
          y2="152"
          stroke="var(--color-guide-line)"
          strokeOpacity="0.65"
          strokeWidth="1.25"
          strokeDasharray="3 3"
        />

        {/* Top badge */}
        <g transform="translate(200, 38)">
          <rect
            width="80"
            height="18"
            rx="5"
            fill="var(--color-guide-line)"
          />
          <text
            x="40"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            balance
          </text>
        </g>

        {/* Bottom-left specimen caption */}
        <text
          x="104"
          y="204"
          fill="var(--color-thumb-text)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="-0.015em"
          fontFamily="var(--font-sans)"
        >
          No single-word orphans
        </text>
        <text
          x="104"
          y="222"
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          text-wrap: balance / pretty
        </text>
      </svg>
    </div>
  );
}

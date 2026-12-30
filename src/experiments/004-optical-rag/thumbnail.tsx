"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 004 (Optical rag typesetting).
 */
export default function OpticalRagThumbnail() {
  const uid = useId();
  const gridId = `rag-grid-${uid}`;
  const fadeId = `rag-fade-${uid}`;
  const maskId = `rag-mask-${uid}`;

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

        {/* Centered editorial specimen card */}
        <rect
          x="104"
          y="56"
          width="272"
          height="116"
          rx="16"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Calm balanced paragraph lines */}
        <rect x="128" y="80" width="194" height="9" rx="3" fill="var(--color-thumb-text)" fillOpacity="0.82" />
        <rect x="128" y="98" width="204" height="9" rx="3" fill="var(--color-thumb-text)" fillOpacity="0.82" />
        <rect x="128" y="116" width="196" height="9" rx="3" fill="var(--color-thumb-text)" fillOpacity="0.82" />
        <rect x="128" y="134" width="188" height="9" rx="3" fill="var(--color-thumb-text)" fillOpacity="0.82" />

        {/* Smooth right-edge rag contour curve */}
        <path
          d="M 329 80 L 329 89 Q 329 93 334 93 Q 339 93 339 98 L 339 107 Q 339 111 335 111 Q 331 111 331 116 L 331 125 Q 331 129 327 129 Q 323 129 323 134 L 323 143"
          fill="none"
          stroke="var(--color-guide-line)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Top badge */}
        <g transform="translate(194, 36)">
          <rect width="92" height="18" rx="5" fill="var(--color-guide-line)" />
          <text
            x="46"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            spread ≤ 8%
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
          Calm right edge
        </text>
        <text
          x="104"
          y="222"
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          track ±20 · zero widows
        </text>
      </svg>
    </div>
  );
}

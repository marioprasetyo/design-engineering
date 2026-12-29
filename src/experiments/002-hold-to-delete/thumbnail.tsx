"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 002 (Hold to delete).
 */
export default function HoldToDeleteThumbnail() {
  const uid = useId();
  const gridId = `hold-grid-${uid}`;
  const fadeId = `hold-fade-${uid}`;
  const maskId = `hold-mask-${uid}`;
  const clipId = `hold-clip-${uid}`;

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
          {/* Clipped progress sweep (64% filled) */}
          <clipPath id={clipId}>
            <rect x="0" y="0" width="142" height="54" rx="14" />
          </clipPath>
        </defs>

        <rect
          width="480"
          height="270"
          fill={`url(#${gridId})`}
          mask={`url(#${maskId})`}
        />

        {/* Mini tactile card shell */}
        <rect
          x="96"
          y="72"
          width="288"
          height="126"
          rx="18"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Centered Hold-to-delete button mid-sweep */}
        <g transform="translate(128, 108)">
          {/* Base button surface */}
          <rect
            width="224"
            height="54"
            rx="14"
            fill="var(--color-status-danger-bg)"
            stroke="var(--color-status-danger-dot)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Base text */}
          <text
            x="122"
            y="32"
            textAnchor="middle"
            fill="var(--color-status-danger-fg)"
            fontSize="15"
            fontWeight="500"
            letterSpacing="-0.015em"
            fontFamily="var(--font-sans)"
          >
            Hold to delete
          </text>

          {/* Clipped red fill + inverted white label */}
          <g clipPath={`url(#${clipId})`}>
            <rect
              width="224"
              height="54"
              rx="14"
              fill="var(--color-status-danger-dot)"
            />
            <text
              x="122"
              y="32"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="15"
              fontWeight="500"
              letterSpacing="-0.015em"
              fontFamily="var(--font-sans)"
            >
              Hold to delete
            </text>
          </g>

          {/* Subtle trash icon (base + inverted) */}
          <g
            transform="translate(42, 18)"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 5h12" />
            <path d="M5 5v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V5" />
            <path d="M7 5V3.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V5" />
          </g>
        </g>

        {/* Bottom-left subtle label */}
        <text
          x="114"
          y="184"
          fill="var(--color-thumb-muted)"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
        >
          clip-path · interruptible · undo
        </text>
      </svg>
    </div>
  );
}

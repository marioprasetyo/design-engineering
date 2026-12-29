"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 002 (Resizable container).
 */
export default function ResizableContainerThumbnail() {
  const uid = useId();
  const gridId = `resize-grid-${uid}`;
  const fadeId = `resize-fade-${uid}`;
  const maskId = `resize-mask-${uid}`;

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

        {/* Width badge floating cleanly above container */}
        <g transform="translate(208, 30)">
          <rect
            width="64"
            height="20"
            rx="10"
            fill="var(--color-thumb-accent)"
          />
          <text
            x="32"
            y="13.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            472px
          </text>
        </g>

        {/* Ghost desktop boundary outline */}
        <rect
          x="64"
          y="64"
          width="352"
          height="162"
          rx="16"
          fill="none"
          stroke="var(--color-thumb-outer-stroke)"
          strokeOpacity="0.6"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Active compact container inside */}
        <rect
          x="104"
          y="64"
          width="272"
          height="162"
          rx="16"
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1.25"
        />

        {/* Top compact nav pills */}
        <rect
          x="120"
          y="80"
          width="54"
          height="16"
          rx="5"
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1"
        />
        <rect
          x="180"
          y="80"
          width="42"
          height="16"
          rx="5"
          fill="var(--color-thumb-inner-fill)"
          opacity="0.55"
        />

        {/* Inner hero + 2 adaptive tiles */}
        <rect
          x="120"
          y="108"
          width="240"
          height="54"
          rx="10"
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1"
        />
        <rect
          x="120"
          y="170"
          width="115"
          height="40"
          rx="8"
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1"
        />
        <rect
          x="245"
          y="170"
          width="115"
          height="40"
          rx="8"
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1"
        />

        {/* Right drag handle pill */}
        <rect
          x="386"
          y="124"
          width="5"
          height="42"
          rx="2.5"
          fill="var(--color-thumb-accent)"
        />
      </svg>
    </div>
  );
}

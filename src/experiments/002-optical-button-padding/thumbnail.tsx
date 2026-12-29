"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 002 (Optical button padding).
 */
export default function OpticalButtonPaddingThumbnail() {
  const uid = useId();
  const gridId = `opt-grid-${uid}`;
  const fadeId = `opt-fade-${uid}`;
  const maskId = `opt-mask-${uid}`;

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

        {/* Centered tactile pill button */}
        <g transform="translate(116, 98)">
          <rect
            width="248"
            height="64"
            rx="32"
            fill="var(--color-thumb-outer-fill)"
            stroke="var(--color-thumb-outer-stroke)"
            strokeWidth="1.25"
          />

          {/* Leading optical padding band (20px scaled = 12px) */}
          <rect
            x="1"
            y="1"
            width="26"
            height="62"
            rx="31"
            fill="var(--color-guide-line)"
            fillOpacity="0.16"
          />
          <line
            x1="27"
            y1="0"
            x2="27"
            y2="64"
            stroke="var(--color-guide-line)"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />

          {/* Trailing standard padding band (36px scaled = 16px) */}
          <rect
            x="211"
            y="1"
            width="36"
            height="62"
            rx="31"
            fill="var(--color-thumb-accent)"
            fillOpacity="0.16"
          />
          <line
            x1="211"
            y1="0"
            x2="211"
            y2="64"
            stroke="var(--color-thumb-accent)"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="2.5 2.5"
          />

          {/* Leading Plus icon */}
          <g
            transform="translate(40, 22)"
            stroke="var(--color-thumb-text)"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="10" y1="2" x2="10" y2="18" />
            <line x1="2" y1="10" x2="18" y2="10" />
          </g>

          {/* Label */}
          <text
            x="76"
            y="38"
            fill="var(--color-thumb-text)"
            fontSize="18"
            fontWeight="500"
            letterSpacing="-0.02em"
            fontFamily="var(--font-sans)"
          >
            New study
          </text>
        </g>

        {/* Left 12px pill badge */}
        <g transform="translate(115, 68)">
          <rect
            width="32"
            height="18"
            rx="5"
            fill="var(--color-guide-line)"
          />
          <text
            x="16"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            12
          </text>
        </g>
        <line
          x1="131"
          y1="86"
          x2="131"
          y2="98"
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />

        {/* Right 16px pill badge */}
        <g transform="translate(329, 68)">
          <rect
            width="32"
            height="18"
            rx="5"
            fill="var(--color-thumb-accent)"
          />
          <text
            x="16"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            16
          </text>
        </g>
        <line
          x1="345"
          y1="86"
          x2="345"
          y2="98"
          stroke="var(--color-thumb-accent)"
          strokeWidth="1.25"
        />

        {/* Bottom-left specimen caption */}
        <text
          x="116"
          y="196"
          fill="var(--color-thumb-text)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="-0.015em"
          fontFamily="var(--font-sans)"
        >
          Optical balance
        </text>
        <text
          x="116"
          y="214"
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          icon side = pad − 4px
        </text>
      </svg>
    </div>
  );
}

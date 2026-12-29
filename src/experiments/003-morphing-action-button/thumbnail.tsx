"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 003 (Morphing action button).
 */
export default function MorphingActionButtonThumbnail() {
  const uid = useId();
  const gridId = `morph-grid-${uid}`;
  const fadeId = `morph-fade-${uid}`;
  const maskId = `morph-mask-${uid}`;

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

        {/* Step 1: Idle pill (muted) */}
        <g transform="translate(186, 48)" opacity="0.55">
          <rect
            width="108"
            height="36"
            rx="10"
            fill="var(--color-thumb-outer-fill)"
            stroke="var(--color-thumb-outer-stroke)"
            strokeWidth="1"
          />
          <text
            x="54"
            y="22.5"
            textAnchor="middle"
            fill="var(--color-thumb-text)"
            fontSize="12.5"
            fontWeight="500"
            fontFamily="var(--font-sans)"
          >
            Deploy
          </text>
        </g>

        {/* Connector line */}
        <line
          x1="240"
          y1="88"
          x2="240"
          y2="104"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1.25"
          strokeDasharray="2 2"
        />

        {/* Step 2: Active loading hero pill */}
        <g transform="translate(162, 108)">
          <rect
            width="156"
            height="44"
            rx="12"
            fill="var(--color-accent-solid)"
          />
          {/* Crisp spinner */}
          <circle
            cx="40"
            cy="22"
            r="6.5"
            fill="none"
            stroke="var(--color-accent-contrast)"
            strokeOpacity="0.25"
            strokeWidth="1.75"
          />
          <path
            d="M 40 15.5 A 6.5 6.5 0 0 1 46.5 22"
            fill="none"
            stroke="var(--color-accent-contrast)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <text
            x="92"
            y="26.5"
            textAnchor="middle"
            fill="var(--color-accent-contrast)"
            fontSize="13.5"
            fontWeight="500"
            letterSpacing="-0.01em"
            fontFamily="var(--font-sans)"
          >
            Deploying…
          </text>
        </g>

        {/* Connector line */}
        <line
          x1="240"
          y1="156"
          x2="240"
          y2="172"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1.25"
          strokeDasharray="2 2"
        />

        {/* Step 3: Success state pill */}
        <g transform="translate(174, 176)">
          <rect
            width="132"
            height="38"
            rx="11"
            fill="var(--color-status-positive-bg)"
            stroke="var(--color-status-positive-dot)"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <path
            d="M 30 19.5 L 34 23.5 L 41 15.5"
            fill="none"
            stroke="var(--color-status-positive-fg)"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="78"
            y="23.5"
            textAnchor="middle"
            fill="var(--color-status-positive-fg)"
            fontSize="13"
            fontWeight="500"
            letterSpacing="-0.01em"
            fontFamily="var(--font-sans)"
          >
            Deployed
          </text>
        </g>
      </svg>
    </div>
  );
}

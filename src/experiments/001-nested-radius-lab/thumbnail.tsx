"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 001 (Optical nested radius).
 * Centered with generous margins and exact concentric geometry: R_out = 40, pad = 18, R_in = 22.
 */
export default function NestedRadiusThumbnail() {
  const uid = useId();
  const gridId = `thumb-grid-${uid}`;
  const fadeId = `thumb-fade-${uid}`;
  const maskId = `thumb-mask-${uid}`;

  const outerX = 88;
  const outerY = 42;
  const outerW = 304;
  const outerH = 192;
  const outerR = 40;

  const pad = 18;
  const innerX = outerX + pad;
  const innerY = outerY + pad;
  const innerW = outerW - pad * 2;
  const innerH = outerH - pad * 2;
  const innerR = outerR - pad; // 22

  const cx = outerX + outerR; // 128
  const cy = outerY + outerR; // 82

  const diag = Math.SQRT1_2;
  const outerArcX = cx - outerR * diag;
  const outerArcY = cy - outerR * diag;
  const innerArcX = cx - innerR * diag;
  const innerArcY = cy - innerR * diag;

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

        {/* Softly vignetted drafting grid so edges stay quiet */}
        <rect
          width="480"
          height="270"
          fill={`url(#${gridId})`}
          mask={`url(#${maskId})`}
        />

        {/* Outer rounded surface (R = 40) */}
        <rect
          x={outerX}
          y={outerY}
          width={outerW}
          height={outerH}
          rx={outerR}
          ry={outerR}
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
        />

        {/* Inner concentric surface (R = 22 = 40 - 18) */}
        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          rx={innerR}
          ry={innerR}
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1"
        />

        {/* Concentric quarter-arc highlights */}
        <path
          d={`M ${outerX} ${cy} A ${outerR} ${outerR} 0 0 1 ${cx} ${outerY}`}
          fill="none"
          stroke="var(--color-guide-line)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d={`M ${innerX} ${cy} A ${innerR} ${innerR} 0 0 1 ${cx} ${innerY}`}
          fill="none"
          stroke="var(--color-thumb-accent)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Radial guide & exact constant gap segment */}
        <line
          x1={cx}
          y1={cy}
          x2={outerArcX}
          y2={outerArcY}
          stroke="var(--color-guide-line)"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />
        <line
          x1={outerArcX}
          y1={outerArcY}
          x2={innerArcX}
          y2={innerArcY}
          stroke="var(--color-guide-line)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Shared center-of-curvature dot */}
        <circle
          cx={cx}
          cy={cy}
          r="8.5"
          fill="var(--color-thumb-accent-ring)"
          className="transition-transform duration-200 [transform-box:fill-box] [transform-origin:center] [transition-timing-function:var(--ease-out)] group-hover:scale-125"
        />
        <circle cx={cx} cy={cy} r="3" fill="var(--color-thumb-accent)" />

        {/* Top padding caliper (18px) */}
        <line
          x1={240}
          y1={outerY + 1}
          x2={240}
          y2={innerY - 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={236}
          y1={outerY + 1}
          x2={244}
          y2={outerY + 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={236}
          y1={innerY - 1}
          x2={244}
          y2={innerY - 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />

        {/* Padding dimension pill */}
        <g transform="translate(226, 17)">
          <rect
            width="28"
            height="18"
            rx="5"
            fill="var(--color-guide-line)"
          />
          <text
            x="14"
            y="12.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            18
          </text>
        </g>

        {/* Outer radius pill */}
        <g transform="translate(34, 64)">
          <rect
            width="42"
            height="20"
            rx="6"
            fill="var(--color-thumb-pill-bg)"
            stroke="var(--color-thumb-pill-stroke)"
            strokeWidth="1"
          />
          <text
            x="21"
            y="13.5"
            textAnchor="middle"
            fill="var(--color-guide-line)"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            R 40
          </text>
        </g>

        {/* Inner radius pill */}
        <g transform="translate(144, 72)">
          <rect
            width="42"
            height="20"
            rx="6"
            fill="var(--color-thumb-pill-bg)"
            stroke="var(--color-thumb-pill-stroke)"
            strokeWidth="1"
          />
          <text
            x="21"
            y="13.5"
            textAnchor="middle"
            fill="var(--color-thumb-accent)"
            fontSize="10"
            fontWeight="500"
            fontFamily="var(--font-mono)"
          >
            R 22
          </text>
        </g>

        {/* Bottom-left typographic specimen inside inner card */}
        <text
          x={innerX + 18}
          y={innerY + innerH - 34}
          fill="var(--color-thumb-text)"
          fontSize="13.5"
          fontWeight="500"
          letterSpacing="-0.015em"
          fontFamily="var(--font-sans)"
        >
          Concentric corners
        </text>
        <text
          x={innerX + 18}
          y={innerY + innerH - 16}
          fill="var(--color-thumb-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          40 − 18 = 22px
        </text>
      </svg>
    </div>
  );
}

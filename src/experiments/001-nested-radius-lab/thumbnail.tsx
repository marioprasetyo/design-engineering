"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 editorial cover thumbnail for Day 001 (Optical nested radius).
 * Mathematically exact concentric geometry: outer R = 44, padding = 20, inner R = 24.
 */
export default function NestedRadiusThumbnail() {
  const uid = useId();
  const gridId = `thumb-grid-${uid}`;

  const outerX = 76;
  const outerY = 44;
  const outerW = 328;
  const outerH = 260;
  const outerR = 44;

  const pad = 20;
  const innerX = outerX + pad;
  const innerY = outerY + pad;
  const innerW = outerW - pad * 2;
  const innerH = outerH - pad * 2;
  const innerR = outerR - pad; // 24

  const cx = outerX + outerR; // 120
  const cy = outerY + outerR; // 88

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
        </defs>

        {/* Adaptive drafting grid */}
        <rect width="480" height="270" fill={`url(#${gridId})`} />

        {/* Outer rounded surface (R = 44) */}
        <rect
          x={outerX}
          y={outerY}
          width={outerW}
          height={outerH}
          rx={outerR}
          ry={outerR}
          fill="var(--color-thumb-outer-fill)"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1.25"
        />

        {/* Inner concentric surface (R = 24 = 44 - 20) */}
        <rect
          x={innerX}
          y={innerY}
          width={innerW}
          height={innerH}
          rx={innerR}
          ry={innerR}
          fill="var(--color-thumb-inner-fill)"
          stroke="var(--color-thumb-inner-stroke)"
          strokeWidth="1.25"
        />

        {/* Subtle corner tangent bounding box */}
        <rect
          x={outerX}
          y={outerY}
          width={outerR}
          height={outerR}
          fill="none"
          stroke="var(--color-guide-line)"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeDasharray="3 3"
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

        {/* Radial vector from shared center through both arcs */}
        <line
          x1={cx}
          y1={cy}
          x2={outerArcX}
          y2={outerArcY}
          stroke="var(--color-guide-line)"
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />
        <line
          x1={outerArcX}
          y1={outerArcY}
          x2={innerArcX}
          y2={innerArcY}
          stroke="var(--color-guide-line)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Shared center-of-curvature dot */}
        <circle
          cx={cx}
          cy={cy}
          r="9"
          fill="var(--color-thumb-accent-ring)"
          className="transition-transform duration-200 [transform-box:fill-box] [transform-origin:center] [transition-timing-function:var(--ease-out)] group-hover:scale-125"
        />
        <circle cx={cx} cy={cy} r="3.25" fill="var(--color-thumb-accent)" />

        {/* Left horizontal padding caliper (20px) */}
        <line
          x1={outerX + 1}
          y1={154}
          x2={innerX - 1}
          y2={154}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={outerX + 1}
          y1={149}
          x2={outerX + 1}
          y2={159}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={innerX - 1}
          y1={149}
          x2={innerX - 1}
          y2={159}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />

        {/* Top vertical padding caliper (20px) */}
        <line
          x1={240}
          y1={outerY + 1}
          x2={240}
          y2={innerY - 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={235}
          y1={outerY + 1}
          x2={245}
          y2={outerY + 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />
        <line
          x1={235}
          y1={innerY - 1}
          x2={245}
          y2={innerY - 1}
          stroke="var(--color-guide-line)"
          strokeWidth="1.25"
        />

        {/* Padding dimension pill */}
        <g transform="translate(226, 20)">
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
            20
          </text>
        </g>

        {/* Outer radius pill */}
        <g transform="translate(22, 66)">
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
            R 44
          </text>
        </g>

        {/* Inner radius pill */}
        <g transform="translate(136, 80)">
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
            R 24
          </text>
        </g>

        {/* Typographic specimen inside inner card */}
        <text
          x="120"
          y="168"
          fill="var(--color-thumb-text)"
          fontSize="14"
          fontWeight="500"
          letterSpacing="-0.015em"
          fontFamily="var(--font-sans)"
        >
          Concentric corners
        </text>
        <text
          x="120"
          y="190"
          fill="var(--color-thumb-muted)"
          fontSize="11.5"
          fontFamily="var(--font-mono)"
        >
          inner = outer − padding
        </text>

        {/* Equation tag */}
        <g transform="translate(278, 212)">
          <rect
            width="86"
            height="22"
            rx="6"
            fill="var(--color-thumb-eq-bg)"
            stroke="var(--color-thumb-eq-stroke)"
            strokeWidth="1"
          />
          <text
            x="43"
            y="14.5"
            textAnchor="middle"
            fill="var(--color-thumb-eq-fg)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            44 − 20 = 24
          </text>
        </g>
      </svg>
    </div>
  );
}

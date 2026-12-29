"use client";

import { useId } from "react";

/**
 * Adaptive Light/Dark 16:9 cover thumbnail for Day 004 (Expanding dynamic pill).
 */
export default function DynamicPillThumbnail() {
  const uid = useId();
  const gridId = `pill-grid-${uid}`;
  const fadeId = `pill-fade-${uid}`;
  const maskId = `pill-mask-${uid}`;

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

        {/* Compact pill above */}
        <g transform="translate(160, 44)">
          <rect
            width="160"
            height="34"
            rx="17"
            fill="#141413"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <rect x="8" y="7" width="20" height="20" rx="6" fill="var(--color-thumb-accent)" />
          <rect x="36" y="13" width="66" height="8" rx="4" fill="rgba(255,255,255,0.22)" />
          {/* Mini waveform bars */}
          <rect x="128" y="13" width="2.5" height="8" rx="1.25" fill="#7DD3FC" />
          <rect x="134" y="10" width="2.5" height="14" rx="1.25" fill="#7DD3FC" />
          <rect x="140" y="12" width="2.5" height="10" rx="1.25" fill="#7DD3FC" />
          <rect x="146" y="14" width="2.5" height="6" rx="1.25" fill="#7DD3FC" />
        </g>

        {/* Soft spring expansion rays */}
        <line
          x1="164"
          y1="78"
          x2="118"
          y2="108"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <line
          x1="316"
          y1="78"
          x2="362"
          y2="108"
          stroke="var(--color-thumb-outer-stroke)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Expanded Dynamic Island player pill */}
        <g transform="translate(108, 108)">
          <rect
            width="264"
            height="112"
            rx="26"
            fill="#141413"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />
          <rect x="16" y="16" width="38" height="38" rx="11" fill="var(--color-thumb-accent)" />
          <text
            x="66"
            y="32"
            fill="#ffffff"
            fontSize="12.5"
            fontWeight="500"
            fontFamily="var(--font-sans)"
          >
            Midnight Study
          </text>
          <text
            x="66"
            y="47"
            fill="rgba(255,255,255,0.55)"
            fontSize="10"
            fontFamily="var(--font-sans)"
          >
            Ambient · 03:42
          </text>

          {/* Waveform */}
          <rect x="224" y="29" width="2.5" height="10" rx="1.25" fill="#7DD3FC" />
          <rect x="230" y="25" width="2.5" height="18" rx="1.25" fill="#7DD3FC" />
          <rect x="236" y="28" width="2.5" height="12" rx="1.25" fill="#7DD3FC" />
          <rect x="242" y="31" width="2.5" height="6" rx="1.25" fill="#7DD3FC" />

          {/* Progress track */}
          <rect x="16" y="70" width="232" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
          <rect x="16" y="70" width="98" height="4" rx="2" fill="#ffffff" />

          {/* Center play badge */}
          <circle cx="132" cy="92" r="10" fill="#ffffff" />
          <path d="M 129.5 88.5 L 136 92 L 129.5 95.5 Z" fill="#141413" />
        </g>
      </svg>
    </div>
  );
}

export default function HanabiComposerThumbnail() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-[var(--color-thumb-bg)] px-8 pb-7 pt-4 select-none"
    >
      {/* Open-air golden hanabi bursts floating above the composer */}
      <svg
        viewBox="0 0 280 96"
        className="-mb-2 w-full max-w-[260px] overflow-visible"
      >
        <g transform="translate(140, 46)" strokeLinecap="round">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
            (deg, i) => {
              const rad = (deg * Math.PI) / 180;
              const len = i % 2 === 0 ? 24 : 16;
              return (
                <line
                  key={deg}
                  x1={Math.cos(rad) * 3}
                  y1={Math.sin(rad) * 3}
                  x2={Math.cos(rad) * len}
                  y2={Math.sin(rad) * len + 4}
                  stroke="#d9a13b"
                  strokeOpacity={i % 2 === 0 ? 0.85 : 0.55}
                  strokeWidth="1.25"
                />
              );
            }
          )}
          <circle r="2" fill="#f5d58a" />
        </g>

        <g transform="translate(82, 58)" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={Math.cos(rad) * 2}
                y1={Math.sin(rad) * 2}
                x2={Math.cos(rad) * 14}
                y2={Math.sin(rad) * 14 + 3}
                stroke="#d9946b"
                strokeOpacity="0.65"
                strokeWidth="1.1"
              />
            );
          })}
        </g>
      </svg>

      {/* Pure floating app composer pill */}
      <div className="relative w-full max-w-[244px] overflow-hidden rounded-[14px] bg-[var(--color-bg-surface)] px-3.5 py-3 shadow-[var(--ring-control-hover)]">
        <div
          style={{
            background:
              "linear-gradient(90deg, transparent 8%, rgba(236,195,108,0.85) 50%, transparent 92%)",
          }}
          className="absolute inset-x-0 top-0 h-px"
        />
        <div className="text-[9.5px] text-[var(--color-text-primary)]">
          Happy New Year 2027
        </div>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="text-[9px] text-[var(--color-text-muted)]">+</span>
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-accent-solid)] text-[8px] text-[var(--color-accent-contrast)]">
            ↑
          </span>
        </div>
      </div>
    </div>
  );
}

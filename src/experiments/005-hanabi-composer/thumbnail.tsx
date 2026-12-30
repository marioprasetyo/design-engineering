export default function HanabiComposerThumbnail() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--color-thumb-bg)] px-8 py-5 select-none"
    >
      <div className="w-full max-w-[248px] overflow-hidden rounded-[14px] bg-[var(--color-bg-surface)] shadow-[var(--ring-inner)]">
        {/* Miniature midnight Hanabi crown */}
        <div
          style={{
            background:
              "radial-gradient(120% 100% at 50% 100%, oklch(0.22 0.032 72) 0%, oklch(0.12 0.01 260) 70%)",
          }}
          className="relative h-[82px] w-full overflow-hidden"
        >
          <svg viewBox="0 0 248 82" className="h-full w-full">
            {/* Stylized champagne Kamuro hanabi bloom */}
            <g transform="translate(124, 38)" strokeLinecap="round">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
                (deg, i) => {
                  const rad = (deg * Math.PI) / 180;
                  const len = i % 2 === 0 ? 22 : 15;
                  const x2 = Math.cos(rad) * len;
                  const y2 = Math.sin(rad) * len + 4;
                  return (
                    <line
                      key={deg}
                      x1={Math.cos(rad) * 3}
                      y1={Math.sin(rad) * 3}
                      x2={x2}
                      y2={y2}
                      stroke={i % 3 === 0 ? "#fff6df" : "#f5d58a"}
                      strokeOpacity={i % 2 === 0 ? 0.85 : 0.55}
                      strokeWidth="1.2"
                    />
                  );
                }
              )}
              <circle r="2.2" fill="#fff8e8" />
            </g>
            <text
              x="12"
              y="18"
              fill="#f5dfb0"
              fillOpacity="0.75"
              fontSize="8"
              letterSpacing="1.2"
              fontFamily="var(--font-mono)"
            >
              2027
            </text>
          </svg>
          <div
            style={{
              background:
                "linear-gradient(90deg, transparent 8%, rgba(248,224,158,0.7) 50%, transparent 92%)",
            }}
            className="absolute inset-x-0 bottom-0 h-px"
          />
        </div>

        {/* Miniature clean composer bottom */}
        <div className="px-3 py-2.5">
          <div className="text-[9px] text-[var(--color-text-primary)]">
            Ship something unforgettable in 2027
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="rounded-full bg-[var(--color-bg-control)] px-2 py-0.5 text-[7.5px] font-medium text-[var(--color-text-secondary)]">
              ✦ Finale
            </span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-accent-solid)] text-[8px] text-[var(--color-accent-contrast)]">
              ↑
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

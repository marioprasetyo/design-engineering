import {
  Frame,
  Grid2x2,
  MessageCircle,
  MousePointer2,
  Scan,
  Share,
  Type,
} from "lucide-react";

export default function MagneticToolbarThumbnail() {
  const items = [
    { icon: MousePointer2, size: 28, lift: 0, active: false },
    { icon: Frame, size: 32, lift: -2, active: false },
    { icon: Type, size: 42, lift: -6, active: true },
    { icon: Scan, size: 32, lift: -2, active: false },
    { icon: Grid2x2, size: 28, lift: 0, active: false },
    { icon: MessageCircle, size: 28, lift: 0, active: false },
    { icon: Share, size: 28, lift: 0, active: false },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full flex-col items-center justify-center gap-7 overflow-hidden bg-[var(--color-thumb-bg)] px-6 py-4 select-none"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-thumb-grid) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Miniature artboard card above dock */}
      <div className="relative flex w-[184px] items-center gap-2.5 rounded-[11px] bg-[var(--color-bg-surface)] p-1.5 shadow-[var(--ring-inner)]">
        <img
          src="/media/covers/cover-03.jpg"
          alt=""
          className="h-11 w-11 shrink-0 rounded-[6px] object-cover"
        />
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-medium leading-none tracking-[-0.01em] text-[var(--color-text-primary)]">
            Velvet Hour
          </span>
          <span className="font-mono text-[8px] leading-none text-[var(--color-text-muted)]">
            Inter · 14px / 1.3
          </span>
        </div>
      </div>

      {/* Miniature magnetic dock bar */}
      <div className="relative rounded-[14px] bg-[var(--color-bg-page)] p-1 shadow-[var(--ring-outer)]">
        <div className="flex h-[38px] items-end gap-1.5 rounded-[10px] bg-[var(--color-bg-surface)] px-2 pb-[5px] shadow-[var(--ring-inner)]">
          {items.map((item, i) => {
            const Icon = item.icon;
            return (
              <div
                key={i}
                style={{
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  transform: `translateY(${item.lift}px)`,
                }}
                className={`relative flex items-center justify-center rounded-[8px] ${
                  item.active
                    ? "bg-[var(--color-bg-control)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                    : "bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] shadow-[var(--ring-outer)]"
                }`}
              >
                {item.active && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-[4px] bg-[var(--color-accent-solid)] px-1.5 py-0.5 text-[7px] font-medium leading-none text-[var(--color-accent-contrast)]">
                    Type
                  </span>
                )}
                <Icon
                  strokeWidth={1.75}
                  className={item.active ? "h-4 w-4" : "h-3 w-3"}
                />
                {item.active && (
                  <span className="absolute -bottom-1.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[var(--color-text-primary)]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

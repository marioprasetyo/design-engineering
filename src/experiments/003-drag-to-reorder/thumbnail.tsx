export default function DragToReorderThumbnail() {
  const rows = [
    { idx: "01", title: "Terracotta Noon", time: "3:34", lifted: false },
    { idx: "02", title: "Warm Stone", time: "4:12", lifted: true },
    { idx: "03", title: "Velvet Hour", time: "2:51", lifted: false },
    { idx: "04", title: "Quiet Grid", time: "3:08", lifted: false },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--color-thumb-bg)] px-8 py-4 select-none"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-thumb-grid) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="relative w-full max-w-[232px] rounded-[13px] bg-[var(--color-bg-page)] p-2 shadow-[var(--ring-inner)]">
        <div className="flex flex-col gap-1.5">
          {rows.map((row) => (
            <div
              key={row.idx}
              className={`flex items-center justify-between rounded-[8px] px-2.5 py-2 ${
                row.lifted
                  ? "relative z-10 -translate-y-0.5 scale-[1.04] bg-[var(--color-bg-surface)] shadow-[var(--shadow-stage-card)]"
                  : "bg-[var(--color-bg-surface)]/90 shadow-[var(--ring-outer)]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="flex flex-col gap-[2px] opacity-45">
                  <span className="flex gap-[2px]">
                    <span className="h-[2px] w-[2px] rounded-full bg-current" />
                    <span className="h-[2px] w-[2px] rounded-full bg-current" />
                  </span>
                  <span className="flex gap-[2px]">
                    <span className="h-[2px] w-[2px] rounded-full bg-current" />
                    <span className="h-[2px] w-[2px] rounded-full bg-current" />
                  </span>
                </span>
                <span className="font-mono text-[8px] tabular-nums text-[var(--color-text-muted)]">
                  {row.idx}
                </span>
                <span className="text-[10px] font-medium tracking-[-0.01em] text-[var(--color-text-primary)]">
                  {row.title}
                </span>
              </div>
              <span className="font-mono text-[8px] tabular-nums text-[var(--color-text-muted)]">
                {row.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

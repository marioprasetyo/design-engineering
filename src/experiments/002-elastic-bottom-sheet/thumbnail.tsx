export default function ElasticBottomSheetThumbnail() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--color-thumb-bg)] px-6 py-4 select-none"
    >
      {/* Subtle architectural dot backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(var(--color-thumb-grid) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Miniature tactile viewport showing scaled background + elevated sheet */}
      <div className="relative h-[168px] w-[158px] overflow-hidden rounded-[14px] bg-[var(--color-bg-page)] p-1 shadow-[var(--ring-inner)]">
        <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[var(--color-bg-control)]">
          {/* Scaled background card */}
          <div className="mx-auto mt-1.5 h-[84px] w-[90%] overflow-hidden rounded-[8px] bg-[var(--color-bg-surface)] p-1.5 opacity-65 shadow-[var(--ring-outer)]">
            <img
              src="/media/covers/cover-02.jpg"
              alt=""
              className="h-full w-full rounded-[5px] object-cover"
            />
          </div>

          {/* Elevated foreground bottom sheet */}
          <div className="absolute inset-x-0 bottom-0 flex h-[106px] flex-col rounded-t-[13px] bg-[var(--color-bg-surface)] px-3 pt-2 shadow-[var(--ring-control-hover)]">
            <span className="mx-auto mb-2 h-[3px] w-7 rounded-full bg-[var(--color-border-control)]" />
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-medium tracking-[-0.01em] text-[var(--color-text-primary)]">
                Share study
              </span>
              <span className="font-mono text-[8px] text-[var(--color-text-muted)]">
                1:1
              </span>
            </div>
            <div className="mb-2 grid grid-cols-3 gap-0.5 rounded-[6px] bg-[var(--color-bg-control)] p-[2px]">
              <span className="rounded-[4px] bg-[var(--color-bg-surface)] py-0.5 text-center text-[7px] font-medium text-[var(--color-text-primary)] shadow-[var(--ring-outer)]">
                Public
              </span>
              <span className="py-0.5 text-center text-[7px] text-[var(--color-text-muted)]">
                Link
              </span>
              <span className="py-0.5 text-center text-[7px] text-[var(--color-text-muted)]">
                Private
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[6px] bg-[var(--color-bg-subtle)] px-2 py-1 shadow-[var(--ring-outer)]">
              <span className="font-mono text-[7px] text-[var(--color-text-muted)]">
                marioprstyo.pro
              </span>
              <span className="rounded-[3px] bg-[var(--color-bg-surface)] px-1 py-0.5 text-[7px] font-medium text-[var(--color-text-primary)] shadow-[var(--ring-outer)]">
                Copy
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

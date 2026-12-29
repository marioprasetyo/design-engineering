"use client";

import { Download, RotateCcw, X } from "lucide-react";
import type { RecordedClip } from "@/lib/stage-recorder";

interface ClipPreviewCardProps {
  clip: RecordedClip;
  slug: string;
  onRecordAgain: () => void;
  onDismiss: () => void;
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ClipPreviewCard({
  clip,
  slug,
  onRecordAgain,
  onDismiss,
}: ClipPreviewCardProps) {
  const filename = `${slug}-10s.${clip.extension}`;
  const seconds = (clip.durationMs / 1000).toFixed(1);

  return (
    <div className="craft-bezel mt-5">
      <section
        aria-label="Recorded clip preview"
        className="craft-bezel-inner overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[0.8125rem] font-medium leading-none text-[var(--color-text-primary)]">
              Clip ready
            </span>
            <span className="font-mono text-[0.75rem] leading-none tabular-nums text-[var(--color-text-muted)]">
              {seconds}s · {clip.width}×{clip.height} ·{" "}
              {clip.extension.toUpperCase()} · {formatBytes(clip.blob.size)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRecordAgain}
              className="craft-ghost hit-expand inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2 text-[0.75rem] font-medium leading-none whitespace-nowrap"
            >
              <RotateCcw
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
              <span>Retake</span>
            </button>

            <a
              href={clip.url}
              download={filename}
              className="craft-btn-primary hit-expand inline-flex h-7 items-center gap-1.5 rounded-[7px] ps-2.5 pe-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
            >
              <Download
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
              <span>Download {clip.extension.toUpperCase()}</span>
            </a>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close clip preview"
              className="craft-ghost hit-expand inline-flex h-7 w-7 items-center justify-center rounded-[7px]"
            >
              <X
                strokeWidth={1.75}
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0"
              />
            </button>
          </div>
        </div>

        <div className="bg-[var(--color-bg-subtle)] p-4">
          <video
            src={clip.url}
            controls
            autoPlay
            loop
            muted
            playsInline
            className="aspect-video w-full rounded-[8px] bg-black shadow-[var(--ring-inner)]"
          />
        </div>
      </section>
    </div>
  );
}

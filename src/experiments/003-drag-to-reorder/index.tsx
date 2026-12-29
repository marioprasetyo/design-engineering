"use client";

import { useState } from "react";
import {
  Reorder,
  motion,
  useDragControls,
  useMotionValue,
} from "motion/react";
import { GripVertical, RotateCcw } from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

interface QueueItem {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
}

const INITIAL_ITEMS: QueueItem[] = [
  {
    id: "terracotta",
    title: "Terracotta Noon",
    subtitle: "Studio Tape 01",
    duration: "3:34",
  },
  {
    id: "velvet-hour",
    title: "Velvet Hour",
    subtitle: "Late Session",
    duration: "2:51",
  },
  {
    id: "warm-stone",
    title: "Warm Stone",
    subtitle: "Analog Study",
    duration: "4:12",
  },
  {
    id: "quiet-grid",
    title: "Quiet Grid",
    subtitle: "Field Notes",
    duration: "3:08",
  },
  {
    id: "slow-shutter",
    title: "Slow Shutter",
    subtitle: "Closing Reel",
    duration: "2:46",
  },
];

function ReorderRow({
  item,
  index,
  total,
  timeScale,
  onMoveBy,
}: {
  item: QueueItem;
  index: number;
  total: number;
  timeScale: number;
  onMoveBy: (id: string, delta: -1 | 1) => void;
}) {
  const y = useMotionValue(0);
  const dragControls = useDragControls();
  const [dragging, setDragging] = useState(false);

  const isTop = index === 0;

  return (
    <Reorder.Item
      value={item}
      id={item.id}
      dragListener={false}
      dragControls={dragControls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      style={{
        y,
        position: "relative",
        zIndex: dragging ? 30 : 1,
        touchAction: "none",
      }}
      layout="position"
      transition={{
        layout: {
          type: "spring",
          duration: 0.34 * timeScale,
          bounce: 0,
        },
      }}
      whileDrag={{
        scale: 1.022,
      }}
      onPointerDown={(e) => {
        dragControls.start(e);
      }}
      className={`group flex items-center justify-between gap-3 rounded-[10px] px-2.5 py-2.5 select-none transition-[background-color,box-shadow] duration-150 [transition-timing-function:var(--ease-out)] ${
        dragging
          ? "cursor-grabbing bg-[var(--color-bg-surface)] shadow-[var(--shadow-stage-card)]"
          : "cursor-grab bg-[var(--color-bg-surface)] shadow-[var(--ring-outer)] hover:bg-[var(--color-bg-subtle)] hover:shadow-[var(--ring-inner)]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {/* Tactile drag grip + keyboard reorder button */}
        <button
          type="button"
          aria-label={`Reorder ${item.title}. Position ${index + 1} of ${total}. Use up or down arrow keys.`}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragControls.start(e);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              onMoveBy(item.id, -1);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              onMoveBy(item.id, 1);
            }
          }}
          className={`flex h-6 w-5 shrink-0 items-center justify-center rounded-[5px] transition-colors ${
            dragging
              ? "cursor-grabbing text-[var(--color-text-primary)]"
              : "cursor-grab text-[var(--color-text-muted)]/60 group-hover:text-[var(--color-text-primary)]"
          }`}
        >
          <GripVertical
            strokeWidth={1.75}
            aria-hidden="true"
            className="h-3.5 w-3.5"
          />
        </button>

        {/* Live position index */}
        <span className="w-5 shrink-0 font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Track info */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[0.8125rem] font-medium leading-[1.3] tracking-[-0.01em] text-[var(--color-text-primary)]">
              {item.title}
            </span>
            {isTop && (
              <motion.span
                layout="position"
                transition={{
                  type: "spring",
                  duration: 0.3 * timeScale,
                  bounce: 0,
                }}
                className="shrink-0 rounded-full bg-[var(--color-bg-control)] px-1.5 py-0.5 text-[0.625rem] font-medium leading-none text-[var(--color-text-secondary)]"
              >
                Next
              </motion.span>
            )}
          </div>
          <p className="truncate text-[0.6875rem] leading-[1.3] text-[var(--color-text-muted)]">
            {item.subtitle}
          </p>
        </div>
      </div>

      {/* Mono duration */}
      <span className="shrink-0 pe-1 font-mono text-[0.75rem] tabular-nums text-[var(--color-text-muted)]">
        {item.duration}
      </span>
    </Reorder.Item>
  );
}

export default function DragToReorderExperiment() {
  const { timeScale } = useStudioTimeScale();
  const [items, setItems] = useState<QueueItem[]>(INITIAL_ITEMS);

  const isReordered = items.some(
    (item, idx) => item.id !== INITIAL_ITEMS[idx].id
  );

  function moveBy(id: string, delta: -1 | 1) {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const nextIdx = idx + delta;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  }

  return (
    <div className="craft-bezel w-full max-w-[420px] select-none">
      <div className="craft-bezel-inner flex flex-col overflow-hidden">
        {/* Card header */}
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-3">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[0.875rem] font-medium leading-none tracking-[-0.015em] text-[var(--color-text-primary)]">
              Up next
            </h3>
            <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
              {items.length} tracks
            </span>
          </div>

          <button
            type="button"
            disabled={!isReordered}
            onClick={() => setItems(INITIAL_ITEMS)}
            className="craft-ghost inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[0.75rem] font-medium disabled:opacity-35"
          >
            <RotateCcw
              strokeWidth={1.75}
              aria-hidden="true"
              className="h-3 w-3"
            />
            Reset
          </button>
        </div>

        {/* Reorderable list */}
        <div className="bg-[var(--color-bg-page)]/60 p-2.5">
          <Reorder.Group
            axis="y"
            values={items}
            onReorder={setItems}
            className="flex flex-col gap-1.5"
          >
            {items.map((item, index) => (
              <ReorderRow
                key={item.id}
                item={item}
                index={index}
                total={items.length}
                timeScale={timeScale}
                onMoveBy={moveBy}
              />
            ))}
          </Reorder.Group>
        </div>
      </div>
    </div>
  );
}

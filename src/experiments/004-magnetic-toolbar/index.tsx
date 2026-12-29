"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  Frame,
  Grid2x2,
  MessageCircle,
  MousePointer2,
  Scan,
  Share,
  Type,
  type LucideIcon,
} from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type ToolId = "select" | "frame" | "type" | "radius" | "grid" | "comment" | "export";

interface ToolItem {
  id: ToolId;
  label: string;
  keyHint: string;
  icon: LucideIcon;
}

const TOOLS: ToolItem[] = [
  { id: "select", label: "Select", keyHint: "1", icon: MousePointer2 },
  { id: "frame", label: "Frame", keyHint: "2", icon: Frame },
  { id: "type", label: "Type", keyHint: "3", icon: Type },
  { id: "radius", label: "Radius", keyHint: "4", icon: Scan },
  { id: "grid", label: "Grid", keyHint: "5", icon: Grid2x2 },
  { id: "comment", label: "Comment", keyHint: "6", icon: MessageCircle },
  { id: "export", label: "Export", keyHint: "7", icon: Share },
];

const BASE_SIZE = 42;
const PEAK_SIZE = 60;
const INFLUENCE_RADIUS = 128;

function MagneticToolButton({
  tool,
  mouseX,
  active,
  hovered,
  instantTooltip,
  dotLayoutId,
  timeScale,
  onHover,
  onSelect,
}: {
  tool: ToolItem;
  mouseX: MotionValue<number>;
  active: boolean;
  hovered: boolean;
  instantTooltip: boolean;
  dotLayoutId: string;
  timeScale: number;
  onHover: (id: ToolId | null) => void;
  onSelect: (id: ToolId) => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const Icon = tool.icon;

  // 1D horizontal distance from pointer to button center
  const distance = useTransform(mouseX, (val) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect || !Number.isFinite(val)) return INFLUENCE_RADIUS + 1;
    return val - (rect.left + rect.width / 2);
  });

  // Smooth bell-shaped magnification + vertical dock lift
  const targetWidth = useTransform(
    distance,
    [-INFLUENCE_RADIUS, -INFLUENCE_RADIUS * 0.45, 0, INFLUENCE_RADIUS * 0.45, INFLUENCE_RADIUS],
    [BASE_SIZE, 49, PEAK_SIZE, 49, BASE_SIZE]
  );

  const springCfg = {
    mass: 0.14 * timeScale,
    stiffness: 290,
    damping: 20,
  };

  const width = useSpring(targetWidth, springCfg);
  const liftY = useTransform(width, [BASE_SIZE, PEAK_SIZE], [0, -7]);
  const iconScale = useTransform(width, [BASE_SIZE, PEAK_SIZE], [1, 1.22]);

  // 2D magnetic glyph pull inside the hovered button
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const smoothPullX = useSpring(pullX, { stiffness: 320, damping: 22 });
  const smoothPullY = useSpring(pullY, { stiffness: 320, damping: 22 });

  return (
    <motion.div
      style={{ width, height: width, y: liftY }}
      className="relative flex shrink-0 items-center justify-center"
    >
      {/* Instant skip-delay tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            key={tool.id}
            initial={
              instantTooltip
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 4, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{
              duration: instantTooltip ? 0.06 : 0.14 * timeScale,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="pointer-events-none absolute -top-9 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-[7px] bg-[var(--color-accent-solid)] px-2 py-1 text-[0.6875rem] font-medium leading-none text-[var(--color-accent-contrast)] shadow-[var(--shadow-control)]"
          >
            <span>{tool.label}</span>
            <kbd className="font-mono text-[0.625rem] opacity-65">
              {tool.keyHint}
            </kbd>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        aria-label={`${tool.label} tool`}
        aria-pressed={active}
        onClick={() => onSelect(tool.id)}
        onPointerEnter={() => onHover(tool.id)}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 7;
          const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 7;
          pullX.set(dx);
          pullY.set(dy);
        }}
        onPointerLeave={() => {
          pullX.set(0);
          pullY.set(0);
          onHover(null);
        }}
        className={`relative flex h-full w-full items-center justify-center rounded-[11px] transition-colors duration-150 [transition-timing-function:var(--ease-out)] active:scale-[0.94] ${
          active
            ? "bg-[var(--color-bg-control)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
            : "bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] shadow-[var(--ring-outer)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)] hover:shadow-[var(--ring-inner)]"
        }`}
      >
        <motion.span
          style={{ scale: iconScale, x: smoothPullX, y: smoothPullY }}
          className="flex items-center justify-center"
        >
          <Icon strokeWidth={1.75} aria-hidden="true" className="h-[18px] w-[18px]" />
        </motion.span>
      </button>

      {/* Active tool dot indicator */}
      {active && (
        <motion.span
          layoutId={dotLayoutId}
          transition={{
            type: "spring",
            duration: 0.34 * timeScale,
            bounce: 0,
          }}
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full bg-[var(--color-text-primary)]"
        />
      )}
    </motion.div>
  );
}

export default function MagneticToolbarExperiment() {
  const { timeScale } = useStudioTimeScale();
  const uid = useId();
  const mouseX = useMotionValue(Infinity);

  const [activeTool, setActiveTool] = useState<ToolId>("select");
  const [hoveredTool, setHoveredTool] = useState<ToolId | null>(null);
  const [dockWarm, setDockWarm] = useState(false);

  // Number keys 1-7 switch tools without colliding with studio shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const match = TOOLS.find((t) => t.keyHint === e.key);
      if (match) setActiveTool(match.id);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-7 select-none">
      {/* Live responsive artboard preview driven by the selected dock tool */}
      <div className="craft-bezel w-full max-w-[444px]">
        <div className="craft-bezel-inner relative flex h-[238px] w-full items-center justify-center overflow-hidden bg-[var(--color-bg-stage)] p-6">
          {/* Optional 6-column layout grid when Grid tool is active */}
          <AnimatePresence>
            {activeTool === "grid" && (
              <motion.div
                key="grid-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 * timeScale }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 grid grid-cols-6 gap-2"
              >
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full rounded-[3px] bg-[var(--color-guide-line)]/10"
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Real specimen card on the artboard */}
          <div className="relative w-[288px]">
            {/* Figma-style selection outline for Select / Frame */}
            <AnimatePresence>
              {(activeTool === "select" || activeTool === "frame") && (
                <motion.div
                  key="selection-ring"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.16 * timeScale }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-[5px] z-20 rounded-[18px] border border-[var(--color-thumb-accent)]"
                >
                  <span className="absolute -left-[3.5px] -top-[3.5px] h-[7px] w-[7px] rounded-[1.5px] border border-[var(--color-thumb-accent)] bg-[var(--color-bg-surface)]" />
                  <span className="absolute -right-[3.5px] -top-[3.5px] h-[7px] w-[7px] rounded-[1.5px] border border-[var(--color-thumb-accent)] bg-[var(--color-bg-surface)]" />
                  <span className="absolute -bottom-[3.5px] -left-[3.5px] h-[7px] w-[7px] rounded-[1.5px] border border-[var(--color-thumb-accent)] bg-[var(--color-bg-surface)]" />
                  <span className="absolute -bottom-[3.5px] -right-[3.5px] h-[7px] w-[7px] rounded-[1.5px] border border-[var(--color-thumb-accent)] bg-[var(--color-bg-surface)]" />
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-[5px] bg-[var(--color-thumb-accent)] px-1.5 py-0.5 font-mono text-[0.625rem] leading-none tabular-nums text-white">
                    {activeTool === "frame" ? "Frame · 288 × 140" : "288 × 140"}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Concentric radius spec guide when Radius tool is active */}
            <AnimatePresence>
              {activeTool === "radius" && (
                <motion.div
                  key="radius-guide"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.16 * timeScale }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 left-0 z-20 flex items-center gap-1.5 rounded-[5px] bg-[var(--color-guide-line)] px-2 py-0.5 font-mono text-[0.625rem] leading-none tabular-nums text-white"
                >
                  R 16 − 8 = 8px
                </motion.div>
              )}
            </AnimatePresence>

            {/* Floating comment pin when Comment tool is active */}
            <AnimatePresence>
              {activeTool === "comment" && (
                <motion.div
                  key="comment-pin"
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 4 }}
                  transition={{
                    type: "spring",
                    duration: 0.34 * timeScale,
                    bounce: 0.14,
                  }}
                  className="absolute -right-4 -top-7 z-30 flex items-center gap-2 rounded-full rounded-bl-[4px] bg-[var(--color-accent-solid)] px-3 py-1.5 text-[0.6875rem] font-medium leading-none text-[var(--color-accent-contrast)] shadow-[var(--shadow-control)]"
                >
                  <span>Tighten outer bevel</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Export ready badge */}
            <AnimatePresence>
              {activeTool === "export" && (
                <motion.div
                  key="export-badge"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 3 }}
                  transition={{ duration: 0.16 * timeScale }}
                  className="absolute -bottom-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--color-bg-surface)] px-2.5 py-1 font-mono text-[0.625rem] leading-none tabular-nums text-[var(--color-text-secondary)] shadow-[var(--ring-control)]"
                >
                  PNG 2× · 576 × 280
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actual miniature UI card */}
            <div className="flex items-center gap-3 rounded-[15px] bg-[var(--color-bg-surface)] p-2 shadow-[var(--ring-inner)]">
              <div className="relative h-[92px] w-[92px] shrink-0 overflow-hidden rounded-[8px] bg-[var(--color-bg-control)]">
                <img
                  src="/media/covers/cover-03.jpg"
                  alt="Warm monochrome stone light study"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[8px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1.5 pe-2">
                <div
                  className={`rounded-[4px] transition-colors duration-150 ${
                    activeTool === "type"
                      ? "bg-[var(--color-thumb-accent)]/14 px-1 -mx-1"
                      : ""
                  }`}
                >
                  <p className="truncate text-[0.875rem] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--color-text-primary)]">
                    Velvet Hour
                  </p>
                  <p className="truncate text-[0.75rem] leading-[1.35] text-[var(--color-text-muted)]">
                    {activeTool === "type"
                      ? "Inter · 14px / 1.3"
                      : "Late Session · 2:51"}
                  </p>
                </div>

                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-status-positive-dot)]" />
                  <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                    Ready · 60fps
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating magnetic dock toolbar */}
      <div className="craft-bezel">
        <div
          role="toolbar"
          aria-label="Canvas tools"
          onPointerMove={(e) => {
            mouseX.set(e.clientX);
          }}
          onPointerEnter={() => setDockWarm(true)}
          onPointerLeave={() => {
            mouseX.set(Infinity);
            setHoveredTool(null);
            setDockWarm(false);
          }}
          className="craft-bezel-inner flex h-[56px] items-end gap-2 px-2.5 pb-[7px]"
        >
          {TOOLS.map((tool) => (
            <MagneticToolButton
              key={tool.id}
              tool={tool}
              mouseX={mouseX}
              active={activeTool === tool.id}
              hovered={hoveredTool === tool.id}
              instantTooltip={dockWarm && hoveredTool !== null}
              dotLayoutId={`dock-active-dot-${uid}`}
              timeScale={timeScale}
              onHover={setHoveredTool}
              onSelect={setActiveTool}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRef, useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import {
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Inbox,
  Plus,
} from "lucide-react";
import { useStudioTimeScale } from "@/components/studio-context";

type Breakpoint = "desktop" | "compact" | "mobile";
type FilterTab = "inbox" | "active" | "done";

interface IssueItem {
  id: string;
  title: string;
  tag: string;
  assignee: string;
  time: string;
  status: FilterTab;
}

const INITIAL_ISSUES: IssueItem[] = [
  {
    id: "DE-104",
    title: "Concentric border-radius math on Safari",
    tag: "Tokens",
    assignee: "MP",
    time: "4m",
    status: "inbox",
  },
  {
    id: "DE-103",
    title: "Zero-bounce spring on segmented tabs",
    tag: "Motion",
    assignee: "MP",
    time: "22m",
    status: "active",
  },
  {
    id: "DE-102",
    title: "Warm OKLCH elevation rings in dark mode",
    tag: "Color",
    assignee: "AK",
    time: "1h",
    status: "inbox",
  },
  {
    id: "DE-101",
    title: "Keyboard roving tabindex on media scrubber",
    tag: "A11y",
    assignee: "BK",
    time: "3h",
    status: "active",
  },
  {
    id: "DE-099",
    title: "Self-hosted Inter & JetBrains Mono woff2",
    tag: "Type",
    assignee: "MP",
    time: "1d",
    status: "done",
  },
];

const MIN_WIDTH = 300;
const MAX_WIDTH = 720;

const PRESETS: { label: string; width: number }[] = [
  { label: "Mobile", width: 324 },
  { label: "Compact", width: 472 },
  { label: "Desktop", width: 688 },
];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function getBreakpoint(width: number): Breakpoint {
  if (width >= 560) return "desktop";
  if (width >= 410) return "compact";
  return "mobile";
}

export default function ResizableContainerExperiment() {
  const { timeScale } = useStudioTimeScale();

  const [width, setWidth] = useState(688);
  const [dragging, setDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>("inbox");
  const [issues, setIssues] = useState<IssueItem[]>(INITIAL_ISSUES);

  const dragStartXRef = useRef(0);
  const dragStartWidthRef = useRef(688);

  const bp = getBreakpoint(width);
  const layoutSpring = {
    type: "spring" as const,
    duration: 0.36 * timeScale,
    bounce: 0,
  };

  function toggleIssueDone(id: string) {
    setIssues((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "done" ? "inbox" : "done" }
          : item
      )
    );
  }

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragStartWidthRef.current = width;
    setDragging(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    const delta = (e.clientX - dragStartXRef.current) * 2;
    setWidth(
      clamp(Math.round(dragStartWidthRef.current + delta), MIN_WIDTH, MAX_WIDTH)
    );
  }

  function handlePointerUp(e: PointerEvent<HTMLButtonElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  const counts = {
    inbox: issues.filter((i) => i.status !== "done").length,
    active: issues.filter((i) => i.status === "active").length,
    done: issues.filter((i) => i.status === "done").length,
  };

  const visibleIssues =
    activeTab === "inbox"
      ? issues.filter((i) => i.status !== "done")
      : issues.filter((i) => i.status === activeTab);

  const navItems: {
    id: FilterTab;
    label: string;
    icon: typeof Inbox;
    count: number;
  }[] = [
    { id: "inbox", label: "Inbox", icon: Inbox, count: counts.inbox },
    { id: "active", label: "In progress", icon: Clock, count: counts.active },
    { id: "done", label: "Done", icon: CheckCircle2, count: counts.done },
  ];

  return (
    <div className="flex w-full flex-col items-center gap-4 select-none">
      {/* Live width badge + quick breakpoint presets */}
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-mono text-[0.75rem] font-medium leading-none tabular-nums transition-colors duration-150 ${
            dragging
              ? "bg-[var(--color-thumb-accent)] text-white"
              : "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
          }`}
        >
          <span>{width}px</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="capitalize">{bp}</span>
        </span>

        <div className="inline-flex h-6 items-center rounded-full bg-[var(--color-bg-control)] p-[2px]">
          {PRESETS.map((preset) => {
            const active =
              (preset.label === "Mobile" && bp === "mobile") ||
              (preset.label === "Compact" && bp === "compact") ||
              (preset.label === "Desktop" && bp === "desktop");
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setWidth(preset.width)}
                className={`h-5 rounded-full px-2 text-[0.6875rem] font-medium leading-none transition-colors duration-150 ${
                  active
                    ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real Linear-style Sprint Inbox inside resizable double-bezel shell */}
      <div
        className="relative flex max-w-full items-stretch"
        style={{
          width: `${width}px`,
          transition: dragging
            ? "none"
            : `width ${360 * timeScale}ms var(--ease-out)`,
        }}
      >
        <div className="craft-bezel w-full min-w-0">
          <div className="craft-bezel-inner overflow-hidden">
            {/* App top bar */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[var(--color-accent-solid)] font-mono text-[0.625rem] font-medium text-[var(--color-accent-contrast)]">
                  DE
                </span>
                <span className="truncate text-[0.75rem] font-medium leading-none text-[var(--color-text-primary)]">
                  Design Engineering
                </span>
              </div>

              <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-[6px] bg-[var(--color-bg-surface)] px-2 text-[0.6875rem] font-medium leading-none text-[var(--color-text-secondary)] shadow-[var(--ring-outer)]">
                <Plus
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0"
                />
                {bp !== "mobile" && <span>New issue</span>}
              </span>
            </div>

            {/* Adaptive workspace body */}
            <div
              className={`grid min-h-[264px] bg-[var(--color-bg-surface)] ${
                bp === "desktop"
                  ? "grid-cols-[156px_minmax(0,1fr)]"
                  : "grid-cols-1"
              }`}
            >
              {/* Navigation: left sidebar on desktop -> horizontal tab rail on compact/mobile */}
              <motion.nav
                layout
                transition={layoutSpring}
                aria-label="Issue views"
                className={
                  bp === "desktop"
                    ? "flex flex-col gap-1 border-e border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-2.5"
                    : "flex items-center gap-1 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] px-2.5 py-2"
                }
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      layout
                      transition={layoutSpring}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`inline-flex items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-[0.75rem] font-medium leading-none transition-colors duration-150 ${
                        bp === "desktop" ? "w-full" : ""
                      } ${
                        active
                          ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow-[var(--ring-control)]"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        {bp !== "mobile" || active ? (
                          <span className="whitespace-nowrap">{item.label}</span>
                        ) : null}
                      </span>
                      <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                        {item.count}
                      </span>
                    </motion.button>
                  );
                })}
              </motion.nav>

              {/* Issue list rows */}
              <div className="min-w-0 divide-y divide-[var(--color-border-subtle)]">
                {visibleIssues.map((issue) => {
                  const isDone = issue.status === "done";
                  return (
                    <motion.div
                      key={issue.id}
                      layout
                      transition={layoutSpring}
                      className={`flex gap-3 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--color-bg-subtle)] ${
                        bp === "mobile"
                          ? "flex-col items-start gap-1.5"
                          : "items-center justify-between"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleIssueDone(issue.id)}
                          aria-label={
                            isDone
                              ? `Mark ${issue.id} incomplete`
                              : `Mark ${issue.id} complete`
                          }
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-primary)]"
                        >
                          {isDone ? (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-status-positive-bg)] text-[var(--color-status-positive-fg)]">
                              <Check strokeWidth={2.5} className="h-2.5 w-2.5" />
                            </span>
                          ) : (
                            <Circle strokeWidth={1.75} className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {bp !== "mobile" && (
                          <span className="shrink-0 font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                            {issue.id}
                          </span>
                        )}

                        <span
                          className={`min-w-0 truncate text-[0.8125rem] leading-[1.35] ${
                            isDone
                              ? "text-[var(--color-text-muted)] line-through"
                              : "text-[var(--color-text-primary)]"
                          }`}
                        >
                          {issue.title}
                        </span>
                      </div>

                      <div
                        className={`flex shrink-0 items-center gap-2 ${
                          bp === "mobile" ? "ps-6" : ""
                        }`}
                      >
                        {bp === "mobile" && (
                          <span className="font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                            {issue.id}
                          </span>
                        )}
                        <span className="rounded-full bg-[var(--color-bg-control)] px-2 py-0.5 text-[0.6875rem] font-medium leading-none text-[var(--color-text-secondary)]">
                          {issue.tag}
                        </span>
                        {bp === "desktop" && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-bg-control)] font-mono text-[0.5625rem] font-medium text-[var(--color-text-secondary)]">
                            {issue.assignee}
                          </span>
                        )}
                        <span className="w-6 text-end font-mono text-[0.6875rem] tabular-nums text-[var(--color-text-muted)]">
                          {issue.time}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right-edge tactile drag handle */}
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label={`Drag to resize container width, currently ${width} pixels`}
          title="Drag edge to resize container"
          className="group/edge absolute -end-5 top-1/2 flex h-16 w-4 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full focus-visible:outline-2"
        >
          <span
            className={`h-10 w-[5px] rounded-full transition-all duration-150 [transition-timing-function:var(--ease-out)] ${
              dragging
                ? "h-12 bg-[var(--color-thumb-accent)]"
                : "bg-[var(--color-border-control)] group-hover/edge:h-12 group-hover/edge:bg-[var(--color-text-primary)]"
            }`}
          />
        </button>
      </div>
    </div>
  );
}

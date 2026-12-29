import type { ComponentType } from "react";

export type ExperimentCategory =
  | "tip"
  | "interaction"
  | "system"
  | "playful"
  | "ai-craft"
  | "compare";

export type StudioBackdrop = "light" | "paper" | "dark" | "grid";

export interface ExperimentMeta {
  /** Zero-padded day number, e.g. "001" */
  day: string;
  /** URL slug, e.g. "nested-radius-lab" */
  slug: string;
  /** Short plain title, sentence case */
  title: string;
  /** One-sentence hook shown on gallery cards and lab header */
  summary: string;
  /** Content pillar category */
  category: ExperimentCategory;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  /** Preferred default backdrop in the 16:9 studio */
  defaultBackdrop?: StudioBackdrop;
  /** Optional copyable CSS / React / prompt snippet */
  snippet?: {
    label: string;
    language: string;
    code: string;
  };
  /** Optional recorded 16:9 loop video(s) for the gallery card thumbnail */
  video?: {
    light: string;
    dark?: string;
  };
  /** Optional link once posted on X */
  xPostUrl?: string;
}

export interface ExperimentEntry {
  meta: ExperimentMeta;
  Component: ComponentType;
  Thumbnail?: ComponentType;
}

export const CATEGORY_LABELS: Record<ExperimentCategory, string> = {
  tip: "CSS Tip",
  interaction: "Interaction",
  system: "Design System",
  playful: "Playful",
  "ai-craft": "AI Craft",
  compare: "Before / After",
};

// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day001NestedRadiusLab from "./001-nested-radius-lab";
import Day001NestedRadiusLabThumbnail from "./001-nested-radius-lab/thumbnail";
import { meta as Day001NestedRadiusLabMeta } from "./001-nested-radius-lab/meta";

export const experiments: ExperimentEntry[] = [
  {
    meta: Day001NestedRadiusLabMeta,
    Component: Day001NestedRadiusLab,
    Thumbnail: Day001NestedRadiusLabThumbnail,
  },
];

export function getExperimentBySlug(slug: string): ExperimentEntry | undefined {
  return experiments.find((entry) => entry.meta.slug === slug);
}

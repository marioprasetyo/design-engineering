// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day003MorphingActionButton from "./003-morphing-action-button";
import Day003MorphingActionButtonThumbnail from "./003-morphing-action-button/thumbnail";
import { meta as Day003MorphingActionButtonMeta } from "./003-morphing-action-button/meta";
import Day002HoldToDelete from "./002-hold-to-delete";
import Day002HoldToDeleteThumbnail from "./002-hold-to-delete/thumbnail";
import { meta as Day002HoldToDeleteMeta } from "./002-hold-to-delete/meta";
import Day001NestedRadiusLab from "./001-nested-radius-lab";
import Day001NestedRadiusLabThumbnail from "./001-nested-radius-lab/thumbnail";
import { meta as Day001NestedRadiusLabMeta } from "./001-nested-radius-lab/meta";

export const experiments: ExperimentEntry[] = [
  {
    meta: Day003MorphingActionButtonMeta,
    Component: Day003MorphingActionButton,
    Thumbnail: Day003MorphingActionButtonThumbnail,
  },
  {
    meta: Day002HoldToDeleteMeta,
    Component: Day002HoldToDelete,
    Thumbnail: Day002HoldToDeleteThumbnail,
  },
  {
    meta: Day001NestedRadiusLabMeta,
    Component: Day001NestedRadiusLab,
    Thumbnail: Day001NestedRadiusLabThumbnail,
  },
];

export function getExperimentBySlug(slug: string): ExperimentEntry | undefined {
  return experiments.find((entry) => entry.meta.slug === slug);
}

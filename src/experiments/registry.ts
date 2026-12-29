// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day004MagneticToolbar from "./004-magnetic-toolbar";
import Day004MagneticToolbarThumbnail from "./004-magnetic-toolbar/thumbnail";
import { meta as Day004MagneticToolbarMeta } from "./004-magnetic-toolbar/meta";
import Day003DragToReorder from "./003-drag-to-reorder";
import Day003DragToReorderThumbnail from "./003-drag-to-reorder/thumbnail";
import { meta as Day003DragToReorderMeta } from "./003-drag-to-reorder/meta";
import Day002ElasticBottomSheet from "./002-elastic-bottom-sheet";
import Day002ElasticBottomSheetThumbnail from "./002-elastic-bottom-sheet/thumbnail";
import { meta as Day002ElasticBottomSheetMeta } from "./002-elastic-bottom-sheet/meta";
import Day001NestedRadiusLab from "./001-nested-radius-lab";
import Day001NestedRadiusLabThumbnail from "./001-nested-radius-lab/thumbnail";
import { meta as Day001NestedRadiusLabMeta } from "./001-nested-radius-lab/meta";

export const experiments: ExperimentEntry[] = [
  {
    meta: Day004MagneticToolbarMeta,
    Component: Day004MagneticToolbar,
    Thumbnail: Day004MagneticToolbarThumbnail,
  },
  {
    meta: Day003DragToReorderMeta,
    Component: Day003DragToReorder,
    Thumbnail: Day003DragToReorderThumbnail,
  },
  {
    meta: Day002ElasticBottomSheetMeta,
    Component: Day002ElasticBottomSheet,
    Thumbnail: Day002ElasticBottomSheetThumbnail,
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

// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day007KillAiSlop from "./007-kill-ai-slop";
import Day007KillAiSlopThumbnail from "./007-kill-ai-slop/thumbnail";
import { meta as Day007KillAiSlopMeta } from "./007-kill-ai-slop/meta";
import Day006EditorialLayout from "./006-editorial-layout";
import Day006EditorialLayoutThumbnail from "./006-editorial-layout/thumbnail";
import { meta as Day006EditorialLayoutMeta } from "./006-editorial-layout/meta";
import Day005NewYearComposer from "./005-new-year-composer";
import Day005NewYearComposerThumbnail from "./005-new-year-composer/thumbnail";
import { meta as Day005NewYearComposerMeta } from "./005-new-year-composer/meta";
import Day004OpticalRag from "./004-optical-rag";
import Day004OpticalRagThumbnail from "./004-optical-rag/thumbnail";
import { meta as Day004OpticalRagMeta } from "./004-optical-rag/meta";
import Day003TabularNumsRace from "./003-tabular-nums-race";
import Day003TabularNumsRaceThumbnail from "./003-tabular-nums-race/thumbnail";
import { meta as Day003TabularNumsRaceMeta } from "./003-tabular-nums-race/meta";
import Day002OpticalButtonPadding from "./002-optical-button-padding";
import Day002OpticalButtonPaddingThumbnail from "./002-optical-button-padding/thumbnail";
import { meta as Day002OpticalButtonPaddingMeta } from "./002-optical-button-padding/meta";
import Day001NestedRadiusLab from "./001-nested-radius-lab";
import Day001NestedRadiusLabThumbnail from "./001-nested-radius-lab/thumbnail";
import { meta as Day001NestedRadiusLabMeta } from "./001-nested-radius-lab/meta";

export const experiments: ExperimentEntry[] = [
  {
    meta: Day007KillAiSlopMeta,
    Component: Day007KillAiSlop,
    Thumbnail: Day007KillAiSlopThumbnail,
  },
  {
    meta: Day006EditorialLayoutMeta,
    Component: Day006EditorialLayout,
    Thumbnail: Day006EditorialLayoutThumbnail,
  },
  {
    meta: Day005NewYearComposerMeta,
    Component: Day005NewYearComposer,
    Thumbnail: Day005NewYearComposerThumbnail,
  },
  {
    meta: Day004OpticalRagMeta,
    Component: Day004OpticalRag,
    Thumbnail: Day004OpticalRagThumbnail,
  },
  {
    meta: Day003TabularNumsRaceMeta,
    Component: Day003TabularNumsRace,
    Thumbnail: Day003TabularNumsRaceThumbnail,
  },
  {
    meta: Day002OpticalButtonPaddingMeta,
    Component: Day002OpticalButtonPadding,
    Thumbnail: Day002OpticalButtonPaddingThumbnail,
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

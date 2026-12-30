// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day004TextWrapBalance from "./004-text-wrap-balance";
import Day004TextWrapBalanceThumbnail from "./004-text-wrap-balance/thumbnail";
import { meta as Day004TextWrapBalanceMeta } from "./004-text-wrap-balance/meta";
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
    meta: Day004TextWrapBalanceMeta,
    Component: Day004TextWrapBalance,
    Thumbnail: Day004TextWrapBalanceThumbnail,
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

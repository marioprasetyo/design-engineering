// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
import Day004DynamicPill from "./004-dynamic-pill";
import Day004DynamicPillThumbnail from "./004-dynamic-pill/thumbnail";
import { meta as Day004DynamicPillMeta } from "./004-dynamic-pill/meta";
import Day003ScrubbableFilmstrip from "./003-scrubbable-filmstrip";
import Day003ScrubbableFilmstripThumbnail from "./003-scrubbable-filmstrip/thumbnail";
import { meta as Day003ScrubbableFilmstripMeta } from "./003-scrubbable-filmstrip/meta";
import Day002ResizableContainer from "./002-resizable-container";
import Day002ResizableContainerThumbnail from "./002-resizable-container/thumbnail";
import { meta as Day002ResizableContainerMeta } from "./002-resizable-container/meta";
import Day001NestedRadiusLab from "./001-nested-radius-lab";
import Day001NestedRadiusLabThumbnail from "./001-nested-radius-lab/thumbnail";
import { meta as Day001NestedRadiusLabMeta } from "./001-nested-radius-lab/meta";

export const experiments: ExperimentEntry[] = [
  {
    meta: Day004DynamicPillMeta,
    Component: Day004DynamicPill,
    Thumbnail: Day004DynamicPillThumbnail,
  },
  {
    meta: Day003ScrubbableFilmstripMeta,
    Component: Day003ScrubbableFilmstrip,
    Thumbnail: Day003ScrubbableFilmstripThumbnail,
  },
  {
    meta: Day002ResizableContainerMeta,
    Component: Day002ResizableContainer,
    Thumbnail: Day002ResizableContainerThumbnail,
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

import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "004",
  slug: "magnetic-toolbar",
  title: "Magnetic toolbar",
  summary:
    "Map pointer distance to continuous spring magnification and 2D magnetic pull without React re-renders.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Distance-driven dock spring",
    language: "tsx",
    code: `const distance = useTransform(mouseX, (val) => {
  const rect = buttonRef.current?.getBoundingClientRect();
  return rect ? val - (rect.left + rect.width / 2) : 130;
});

const targetWidth = useTransform(distance, [-128, 0, 128], [42, 60, 42]);
const width = useSpring(targetWidth, { mass: 0.14, stiffness: 290, damping: 20 });
const liftY = useTransform(width, [42, 60], [0, -7]);`,
  },
};

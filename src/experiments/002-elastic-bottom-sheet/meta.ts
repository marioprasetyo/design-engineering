import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "002",
  slug: "elastic-bottom-sheet",
  title: "Elastic bottom sheet",
  summary:
    "Track the pointer 1:1, scale the backdrop from the same motion value, and finish releases with velocity.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "1:1 drag + linked backdrop",
    language: "tsx",
    code: `const y = useMotionValue(0);
const bgScale = useTransform(y, [0, CLOSED_Y], [0.935, 1]);
const scrimOpacity = useTransform(y, [0, CLOSED_Y], [0.34, 0]);

<motion.section
  drag="y"
  dragConstraints={{ top: 0, bottom: CLOSED_Y }}
  dragElastic={{ top: 0.22, bottom: 0.08 }}
  dragMomentum={false}
  style={{ y, touchAction: "none" }}
  onDragEnd={(_, info) => {
    const dismiss = info.velocity.y > 480 || y.get() > 195;
    animate(y, dismiss ? CLOSED_Y : 0, {
      type: "spring",
      duration: 0.44,
      bounce: dismiss ? 0 : 0.16,
      velocity: info.velocity.y,
    });
  }}
/>`,
  },
};

import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "003",
  slug: "morphing-action-button",
  title: "Morphing action button",
  summary:
    "Smoothly morph button width, icon, and label across idle, loading, success, and error states with zero layout shift.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Measured width + popLayout swap",
    language: "tsx",
    code: `<motion.button
  animate={{ width: measuredWidth || "auto" }}
  transition={{ type: "spring", duration: 0.35, bounce: 0 }}
>
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.span
      key={status}
      initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
    >
      {label}
    </motion.span>
  </AnimatePresence>
</motion.button>`,
  },
};

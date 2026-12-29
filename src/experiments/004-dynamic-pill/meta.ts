import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "004",
  slug: "dynamic-pill",
  title: "Expanding dynamic pill",
  summary:
    "Fluid spring-morphing status pill transitioning smoothly across idle, live waveform, countdown timer, and expanded media player.",
  category: "interaction",
  date: "2026-12-29",
  defaultBackdrop: "light",
  snippet: {
    label: "Fluid pill dimensions + popLayout content",
    language: "tsx",
    code: `<motion.div
  animate={{ width: cfg.w, height: cfg.h, borderRadius: cfg.r }}
  transition={{ type: "spring", duration: 0.46, bounce: 0.12 }}
  className="overflow-hidden bg-[#121211] text-white"
>
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.div
      key={state}
      initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
    />
  </AnimatePresence>
</motion.div>`,
  },
};

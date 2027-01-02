"use client";

import { createContext, useContext } from "react";

interface StudioContextValue {
  /** 1 at normal speed, 4 when 0.25x slow-mo QA mode is active */
  timeScale: number;
  /** True when 0.25x slow-mo QA mode is active */
  slowMo: boolean;
}

export const StudioContext = createContext<StudioContextValue>({
  timeScale: 1,
  slowMo: false,
});

/**
 * Read studio playback speed inside any experiment.
 * Multiply transition/spring durations by `timeScale` so pressing `Alt+M`
 * in the 16:9 studio lets you inspect animations at 0.25x speed.
 */
export function useStudioTimeScale() {
  return useContext(StudioContext);
}

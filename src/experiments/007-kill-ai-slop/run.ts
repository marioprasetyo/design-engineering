import { useEffect, useRef, type RefObject } from "react";
import { ARRANGE } from "./arrange";

/** Slow fades don't need more pictures than this in a second. */
const PICTURES = 30;

/**
 * Keeps the time for squares that fade, in seconds. It waits until the parts have arrived,
 * rests while the squares are out of view, and never starts when someone asked for less motion.
 */
export function useRun(
  ref: RefObject<HTMLElement | null>,
  paint: RefObject<(() => void) | null>,
  { calm, timeScale }: { calm: boolean; timeScale: number }
) {
  const time = useRef(0);

  useEffect(() => {
    const box = ref.current;
    if (!box || calm) return;
    let frame = 0;
    let last = 0;
    let since = 0;
    const run = (now: number) => {
      const passed = Math.min((now - last) / 1000, 0.1);
      last = now;
      time.current += passed / timeScale;
      since += passed;
      if (since >= 0.9 / PICTURES) {
        since = 0;
        paint.current?.();
      }
      frame = requestAnimationFrame(run);
    };
    const start = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const view = new IntersectionObserver((seen) => (seen[seen.length - 1].isIntersecting ? start() : stop()));
    const wait = window.setTimeout(() => view.observe(box), time.current ? 0 : (ARRANGE + 0.1) * 1000 * timeScale);
    return () => {
      window.clearTimeout(wait);
      view.disconnect();
      stop();
    };
  }, [ref, paint, calm, timeScale]);

  return time;
}

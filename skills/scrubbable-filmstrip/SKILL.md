---
name: scrubbable-filmstrip
description: Build a tactile scrubbable media timeline with hover/drag frame scrubbing, a clamped floating preview thumbnail, live timecode, and Gaussian distance-weighted tick magnification. Use for video players, photo galleries, and timeline editors.
---

# Scrubbable filmstrip

Turn static media progress bars into direct-manipulation filmstrips where every hover or drag surfaces a live frame preview and tactile magnifying tick marks.

## Architecture

1. **Gaussian tick magnification:** Compute each tick's height from its normalized distance to the active playhead:
   ```ts
   const lift = Math.exp(-Math.pow(Math.abs(tickRatio - ratio) / 0.095, 2));
   const height = Math.round(baseHeight + lift * 18);
   ```
2. **Clamped floating preview:** Anchor the preview thumbnail horizontally to the playhead while clamping `left` inside `[16%, 84%]` so it never clips outside the card edges.
3. **Pointer capture + keyboard fallback:** Use `setPointerCapture` on drag for smooth scrubbing even when the cursor leaves the track vertically, and support `ArrowLeft` / `ArrowRight` on `role="slider"`.

## Checklist

- [ ] Floating preview card never overflows or clips at `0%` or `100%`.
- [ ] Timecode uses `font-variant-numeric: tabular-nums` so scrubbing never jitters.
- [ ] Playhead updates 1:1 on pointer drag with zero lag.

---
name: elastic-bottom-sheet
description: Build a 1:1 pointer-tracked elastic bottom sheet with velocity-seeded spring release, top rubber-band resistance, and linked backdrop scaling.
---

# Elastic Bottom Sheet

## Rule
Split every sheet gesture into two strict phases:
1. **Track phase (`pointerdown` → `pointermove`):** Drive `y` 1:1 via `useMotionValue(0)` with zero easing, zero spring, and zero React re-renders per frame. Allow elastic rubber-band pull past the top boundary (`dragElastic={{ top: 0.22 }}`) with a matching bottom skirt so over-drag never exposes a gap.
2. **Release phase (`pointerup`):** Dismiss on **distance OR velocity** (`velocity.y > 480 || y > 195`). Seed the release spring with `info.velocity.y`. Use subtle settle bounce (`0.16`) on drag releases, and **zero bounce (`0`)** when triggered programmatically by a button.

## Linked Depth
Derive dimming scrim opacity and underlying page scale from the exact same `y` motion value via `useTransform` so interrupting mid-close never drifts layers apart.

```tsx
const y = useMotionValue(0);
const bgScale = useTransform(y, [0, CLOSED_Y], [0.935, 1]);
const scrimOpacity = useTransform(y, [0, CLOSED_Y], [0.34, 0]);
```

## Guardrails
- Stop any running spring immediately in `onDragStart` so the sheet is always catchable mid-flight.
- Set `touch-action: none` on the draggable sheet and `onPointerDown={(e) => e.stopPropagation()}` on inner buttons/controls.
- Under `prefers-reduced-motion`, keep 1:1 tracking and remove release bounce.

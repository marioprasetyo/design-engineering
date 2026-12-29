---
name: drag-to-reorder
description: Build a physical 1:1 drag-to-reorder list with elevated lift feedback, zero-bounce sibling displacement, and keyboard arrow reordering.
---

# Drag-to-Reorder List

## Rule
1. **Direct 1:1 vertical tracking** on the dragged row (`useMotionValue(0)`), with `touch-action: none` so touch browsers never hijack the gesture.
2. **Physical lift only while airborne:** Keep resting rows flat with `0 0 0 1px` rings, and apply `scale: 1.022`, `z-index: 30`, and layered elevation only while dragging so depth reads immediately.
3. **Zero-bounce sibling displacement:** Displace neighboring rows with `layout="position"` and `{ type: "spring", duration: 0.34, bounce: 0 }` so lists never jitter when passing rapidly over multiple slots.
4. **Keyboard parity:** Allow `ArrowUp` / `ArrowDown` on each row's grip handle to reorder the same state array cleanly.

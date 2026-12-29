---
name: magnetic-toolbar
description: Build a macOS-style magnetic floating dock toolbar with continuous distance-driven spring magnification, 2D glyph pull, and instant skip-delay tooltips.
---

# Magnetic Toolbar

## Rule
1. **Single `mouseX` motion value:** Track pointer X on the dock container via `useMotionValue(Infinity)` so pointer movement never triggers React re-renders.
2. **Continuous bell magnification:** Transform each button's distance from `mouseX` (`[-128, 0, 128] -> [42, 60, 42]`) and smooth with `useSpring({ mass: 0.14, stiffness: 290, damping: 20 })`. Derive vertical dock lift (`[0, -7]`) and icon scale (`[1, 1.22]`) from the exact same spring value.
3. **2D magnetic pull:** Offset the hovered button's inner icon slightly toward the pointer (`±3.5px`) with a tight spring and reset to `0` on `pointerleave`.
4. **Skip-delay tooltips:** Fade/scale the first tooltip in, then swap adjacent tooltips instantly while the pointer stays inside the toolbar.

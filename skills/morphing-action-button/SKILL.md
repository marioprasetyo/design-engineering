---
name: morphing-action-button
description: Build a zero-layout-shift morphing async action button that smoothly animates its width, icon, and label across idle, loading, success, and error states. Use for deploy, save, submit, and payment buttons.
---

# Morphing action button

Async buttons should keep the user's eye in one place—smoothly morphing their width and cross-fading icon + label in-place instead of snapping widths or spawning a noisy toast.

## Architecture

1. **Measure the active state's natural width** via a hidden `ResizeObserver` sizer span so the button animates between concrete pixel widths with `{ type: "spring", duration: 0.35, bounce: 0 }` instead of snapping `width: auto`.
2. **Cross-fade states with `AnimatePresence mode="popLayout" initial={false}`:**
   - Enter from `opacity: 0, y: 8, filter: "blur(4px)"` → `opacity: 1, y: 0, filter: "blur(0px)"`.
   - Exit to `opacity: 0, y: -8, filter: "blur(4px)"`.
3. **Fast perceived speed:** Use a `650ms linear infinite` spinner (faster spin feels faster even at identical network latency).
4. **Error feedback:** Tint to danger surface + subtle damped horizontal shake (`[0, -5, 5, -3, 2, 0]`, `320ms`), then return to idle so the user can retry immediately.
5. **Accessibility:** Pair with a permanent polite `role="status"` live region announcing state changes.

## Checklist

- [ ] Width morphs smoothly between states with zero layout jump on sibling controls.
- [ ] `initial={false}` prevents mount animation on first render.
- [ ] Press feedback uses `scale(0.96)` when enabled and is disabled while loading.
- [ ] Screen readers receive state updates via a mounted `role="status"` region.

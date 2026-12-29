---
name: dynamic-pill
description: Build a fluid spring-morphing Dynamic Island status pill that animates width, height, and border-radius smoothly across idle, live waveform, countdown timer, and expanded media states. Use for floating live activity pills, notifications, and compact-to-expanded controls.
---

# Expanding dynamic pill

Morph one floating status surface smoothly across multiple compact and expanded states without layout jumps or clipped intermediate frames.

## Architecture

1. **Concrete dimensions per state:** Map each state (`idle`, `music`, `timer`, `expanded`) to explicit `{ width, height, borderRadius }` and animate them together on one `overflow-hidden` container with a damped spring (`duration: 0.46, bounce: 0.1`).
2. **Blur + scale content swap:** Render inner views inside `<AnimatePresence mode="popLayout" initial={false}>` using `opacity: 0, scale: 0.94, filter: "blur(5px)"` so old and new content cross-fade smoothly while the shell resizes.
3. **Stable anchor wrapper:** Keep the pill inside a fixed-height container so expanding never pushes controls underneath.
4. **Live indicators:** Pair with `tabular-nums` on timers and subtle repeating waveform bars that pause cleanly on toggle.

## Checklist

- [ ] Width, height, and border-radius animate synchronously on one container.
- [ ] `initial={false}` skips entrance animation on initial page load.
- [ ] Expanding never shifts sibling controls below.
- [ ] Respects `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.

---
name: resizable-container
description: Build a live resizable container playground with pointer-captured edge dragging, live pixel width badge, and container-driven responsive layout transitions across desktop, compact, and mobile breakpoints. Use when designing or demoing adaptive layouts and container queries.
---

# Resizable container

Let components respond to their own container width rather than the global browser viewport, and preview every breakpoint fluidly by dragging the container edge.

## Architecture

1. **Direct 1:1 edge dragging:** Use `setPointerCapture` on the edge handle and disable CSS `width` transition while dragging (`transition: dragging ? "none" : "width 360ms var(--ease-out)"`) so dragging feels instant while preset clicks glide smoothly.
2. **Container-driven breakpoints:** Switch structural layout cleanly at explicit container widths (e.g. `>= 560px` desktop sidebar, `390–559px` compact top rail, `< 390px` stacked mobile cards).
3. **Spring layout morphing:** Use Framer Motion `layout` with `{ type: "spring", duration: 0.38, bounce: 0 }` on internal nav items, media cards, and tiles so crossing a breakpoint morphs rather than snaps.
4. **Live spec readout:** Show a tabular-nums width pill (`472px · Compact`) that highlights while dragging.

## Checklist

- [ ] Container width tracks pointer 1:1 during drag with zero transition lag.
- [ ] Zero text clipping or horizontal overflow at minimum width (`292px`).
- [ ] Preset buttons (`Mobile`, `Compact`, `Desktop`) provide an accessible single-click alternative to dragging.

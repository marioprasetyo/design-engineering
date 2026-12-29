---
name: hold-to-delete
description: Build a tactile hold-to-delete button using a synchronized CSS clip-path fill overlay, interruptible release animation, keyboard Space/Enter hold support, and instant undo recovery. Use for destructive actions instead of repetitive confirmation modals.
---

# Hold to delete

Replace repetitive "Are you sure?" modals on reversible destructive actions with a hold-to-confirm button that sweeps a solid fill across the label, smoothly cancels if released early, and offers an immediate Undo state.

## Architecture

1. **Duplicate the label inside a `clip-path` overlay** so the text and icon invert from red-on-tint to white-on-red with zero layout jitter:
   ```css
   .hold-fill {
     position: absolute;
     inset: 0;
     clip-path: inset(0 calc((1 - var(--progress)) * 100%) 0 0);
   }
   ```
2. **Drive progress with `requestAnimationFrame`** (`~1050ms` hold, `~260ms` release rebound) so releasing halfway smoothly reverses from the exact current progress and can be caught mid-rebound.
3. **Press feedback:** Scale down to `0.96` (`150ms cubic-bezier(0.23, 1, 0.32, 1)`) while held.
4. **Keyboard & recovery:** Support holding `Space` / `Enter` (`!e.repeat`), cancel on `blur` / `pointerleave`, and morph cleanly into an inline `Undo` state on completion.

## Checklist

- [ ] Releasing before 100% smoothly retracts from current progress without jumping to 0.
- [ ] Label and icon invert seamlessly via `clip-path: inset(...)` with no width shift.
- [ ] Works with both pointer press and keyboard `Space` / `Enter`.
- [ ] Completing the hold transitions into an accessible `Undo` control.

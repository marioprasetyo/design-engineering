---
name: hanabi-composer
description: Crown a minimal floating app composer with open-air champagne-gold Japanese hanabi firework physics and a reflected top-border specular glint.
---

# Hanabi Composer (New Year 2027 Effect)

## Visual Restraint Rules
1. **No wrapper box around the sky:** Float a transparent Retina `<canvas>` directly above the composer's top edge so hanabi embers bloom freely in open space—no demo chrome, no labels, no fake trigger buttons.
2. **Real product composer only:** Keep strictly real app controls (`+`, attach, mic, circular `↑` Send). Submitting the message launches a staggered triple-bloom celebration straight from the composer's top edge.
3. **Theme-calibrated gold palette:**
   - **Dark mode (`lighter` blend):** `#fff6df`, `#f7dc94`, `#eab860`, `#f6c9b8`
   - **Light mode (`source-over` blend):** `#a66d10`, `#c98a1c`, `#de9e2a`, `#b55d46`
4. **Reflected top-border glint:** Drive the composer's `1px` top champagne hairline and soft top horizon aura directly from burst energy via DOM `ref` (`style.opacity`), never React state.

## Kamuro (Weeping Willow) Physics
- Clear each frame with `globalCompositeOperation = "destination-out"` (`rgba(0,0,0,0.16)`) for clean transparent persistence.
- Apply `drag = Math.pow(0.964, step)` and `gravity = 0.032 * step` per 60fps tick, plus late-stage twinkle (`0.65 + 0.35 * Math.sin(age * 0.55 + phase)`).
- Scale steps by `dt / timeScale` and render quiet static starlight under `prefers-reduced-motion: reduce`.

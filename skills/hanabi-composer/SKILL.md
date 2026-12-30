---
name: hanabi-composer
description: Build a minimal UI composer crowned with restrained champagne-gold Japanese hanabi firework physics, zero-re-render Canvas rAF, and a reflected top-seam specular glint.
---

# Hanabi 2027 Composer

## Visual Restraint Rules
1. **Separate glamor from input:** Confine celebration effects to a dedicated midnight-lacquer top crown (`overflow: hidden`) fused cleanly above a whisper-minimal composer—never clutter the text input or buttons with rainbow gradients or loud emojis.
2. **Restrained champagne palette:** Use warm champagne (`#f7dc94`), pearl (`#fff6df`), and rose-gold (`#f6c9b8`) over a deep obsidian radial horizon (`oklch(0.105 0.008 265)` → `oklch(0.21 0.032 72)`).
3. **Reflected seam glint:** Tie the sky to the UI by driving the `1px` champagne gradient seam between the canopy and composer directly from burst energy via a DOM `ref` (`el.style.opacity`), never React state.

## Kamuro (Weeping Willow) Physics
Run a single Retina-scaled (`devicePixelRatio <= 2`) `<canvas>` `requestAnimationFrame` loop with zero `setState` per frame:
- **Trail persistence:** Clear with `globalCompositeOperation = "destination-out"` (`rgba(0,0,0,0.16)`) then draw embers with `globalCompositeOperation = "lighter"` so trails glow softly without smearing the background.
- **Per-frame ember kinematics:**
  - Drag: `0.964` (Kamuro weeping willow) / `0.952` (Kiku chrysanthemum)
  - Gravity: `0.032` / `0.024` per 60fps step
  - Late-stage twinkle: modulate alpha with `0.65 + 0.35 * Math.sin(age * 0.55 + phase)` after 45% lifetime.

## Motion & Accessibility Guardrails
- Scale physics timesteps by `dt / timeScale` so slow-motion inspection (`0.25×`) stays silky.
- Respect `prefers-reduced-motion: reduce`: render calm static starlight dots in the top canopy and disable particle launches.
- Use `scale(0.96)` over `150ms cubic-bezier(0.23, 1, 0.32, 1)` on buttons and contextual `scale(0.25 -> 1)` + `blur(4px -> 0)` crossfade on the Send icon (`ArrowUp` → `Check`).

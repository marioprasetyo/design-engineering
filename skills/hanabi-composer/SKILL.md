---
name: hanabi-composer
description: Build a centered minimal floating App Composer with an automatic left-to-right sunset transition, a midnight 00:00 Japanese Hanabi starmine barrage that writes "Happy New Year 2027" in golden sparks, and a sunrise return to light mode.
---

# Hanabi Composer

A minimal floating App Composer anchored dead-center in the canvas with a complete New Year's Eve-to-morning cycle: left-to-right solar sunset, midnight 00:00 Japanese Hanabi barrage with spark-written typography, and dawn sunrise back to daylight.

## Core Rules

1. **Dead-center composer, full-bleed canvas** — Anchor the floating composer in the exact center of the stage (`relative z-10`) with a single full-bleed Retina `<canvas>` behind it (`absolute inset-0 z-0`). Never wrap the composer in a demo card, sky box, or helper label.
2. **Left-to-right solar arc (`Matahari Terbenam` → `Matahari Terbit`)** — In Light mode, arc the sun smoothly from upper-left across the composer down behind the right horizon (`horizonY`) while transitioning sky luminance from daylight → golden hour → dusk → warm obsidian night, flipping the composer into Dark surface at the twilight crossover (`p = 0.56`). After the celebration finishes, rise a fresh morning sun from the left horizon back to Light mode (`p = 0.44`).
3. **Never use `destination-out` decay on dark canvases** — Translucent `destination-out` hits an 8-bit alpha quantization floor and burns dark gray ghost silhouettes into obsidian skies. Call `ctx.clearRect(0, 0, w, h)` every frame and draw each spark's tapered trail from its own ring buffer of recent positions (`5–14` points).
4. **00:00 Starmine barrage + 5 authentic Hanabi varieties** — Launch multi-rocket synchronized waves (`50–90ms` stagger across full sky width) combining `kamuro` (weeping willow), `ring` (tilted 3D Saturn ellipse + pistil), `senrin` (6 carriers sub-bursting into micro-bouquets), `botan` (double-layer peony), and `palm` (11 bold arching fronds) across 5 jewel palettes with brief radial detonation flashes.
5. **Moji-Hanabi spark typography** — Sample `"Happy New Year"` / `"2027"` onto an offscreen canvas (`step = 3px`), launch a central carrier rocket, expand embers along an out-quartic ease (`1 - (1 - t)^4`) onto the exact glyph pixels, shimmer in place with subtle micro-sway, then release into weeping golden stardust under gravity (`0.022`).
6. **Zero React state in `requestAnimationFrame`** — Keep sky progression, rockets, sparks, flashes, and reflected composer top-edge rim opacity in mutable refs. Only flip `isNight` at the twilight and dawn crossovers.

## Reference Pattern

```ts
// 1. Clean wipe every frame (mathematically zero ghost trails)
ctx.globalCompositeOperation = "source-over";
ctx.clearRect(0, 0, w, h);

// 2. Left-to-right sunset arc clipped cleanly at composer top edge (horizonY)
const t = easeInOutCubic(clamp01(p / 0.88));
const sunX = lerp(morningX, rightAnchorX, t);
const inv = 1 - t;
const sunY = inv * inv * morningY + 2 * inv * t * (zenithY - 12) + t * t * (horizonY + 34);

// 3. Moji-Hanabi ember assembly onto sampled glyph coordinates
if (spark.age < spark.expandFrames) {
  const k = 1 - Math.pow(1 - spark.age / spark.expandFrames, 4);
  spark.x = lerp(spark.ox, spark.tx, k);
  spark.y = lerp(spark.oy, spark.ty, k);
}
```

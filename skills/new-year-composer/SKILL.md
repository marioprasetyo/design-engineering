---
name: new-year-composer
description: Build a centered minimal floating App Composer with an automatic East-to-West sunset transition that switches the site to Dark mode, a midnight 00:00 Japanese Hanabi barrage that writes "Happy New Year 2027" in pinpoint sparks, and an East sunrise return to Light mode.
---

# New Year Composer

A minimal floating App Composer anchored dead-center in the canvas with a complete New Year's Eve-to-morning cycle: left-to-right solar sunset, midnight 00:00 Japanese Hanabi barrage with spark-written typography, and dawn sunrise back to daylight.

## Core Rules

1. **Dead-center composer, full-bleed canvas** — Anchor the floating composer in the exact center of the stage (`relative z-10`) with a single full-bleed Retina `<canvas>` behind it (`absolute inset-0 z-0`). Never wrap the composer in a demo card, sky box, or helper label.
2. **True East-to-West solar arc hugging the composer (pure Light → Black → Light)** — Inset the dome radius inside the composer's flat top edge (`rx = halfW - 46`) with no artificial horizontal clip so the real `z-10` opaque composer physically occludes the sun. For sunset (`Matahari Terbenam`), arc East→West (`theta: π → 0`, left edge → top → right edge) while cross-fading cleanly into obsidian Black mode (`rgba(20, 19, 18)` — zero orange wash). After the multi-wave midnight celebration finishes, for sunrise (`Matahari Terbit`), rise a fresh morning sun from the **left (East)** edge again (`theta: π → 0.54π`) as Black returns to Light mode, then fade the sun completely out.
3. **Never use `destination-out` decay on dark canvases** — Translucent `destination-out` hits an 8-bit alpha quantization floor and burns dark gray ghost silhouettes into obsidian skies. Call `ctx.clearRect(0, 0, w, h)` every frame and draw each spark's tapered trail from its own ring buffer of recent positions (`5–14` points).
4. **00:00 Starmine barrage + 5 authentic Hanabi varieties** — Launch multi-rocket synchronized waves (`50–90ms` stagger across full sky width) combining `kamuro` (weeping willow), `ring` (tilted 3D Saturn ellipse + pistil), `senrin` (6 carriers sub-bursting into micro-bouquets), `botan` (double-layer peony), and `palm` (11 bold arching fronds) across 5 jewel palettes with brief radial detonation flashes.
5. **Authentic ballistic Moji-Hanabi ignition ("menyala")** — Sample `"Happy New Year"` / `"2027"` onto an offscreen canvas (`step = 3px`), launch a single central shell, and solve exact initial radial velocity under real air drag (`v0 = delta / ((1 - 0.84^17) / (1 - 0.84))`). Pellets shoot outward as dim unlit fuse streaks, then **ignite simultaneously ("menyala")** with a hot white-gold flare the instant they decelerate into letter positions, burning with real sizzling crackle and slow gravity drift before drooping into amber willow burnout.
6. **Zero React state in `requestAnimationFrame`** — Keep sky progression, rockets, sparks, flashes, and reflected composer top-edge rim opacity in mutable refs. Only flip `isNight` at the twilight and dawn crossovers.

## Reference Pattern

```ts
// 1. Clean wipe every frame (mathematically zero ghost trails)
ctx.globalCompositeOperation = "source-over";
ctx.clearRect(0, 0, w, h);

// 2. Semicircle solar arc hugging the composer (left edge → top → right edge)
const t = easeInOutCubic(clamp01(p / 0.92));
const theta = Math.PI * (1 - t);
const sunX = centerX + Math.cos(theta) * rx;
const sunY = horizonY + 24 - Math.sin(theta) * ry;

// 3. Moji-Hanabi ember assembly onto sampled glyph coordinates
if (spark.age < spark.expandFrames) {
  const k = 1 - Math.pow(1 - spark.age / spark.expandFrames, 4);
  spark.x = lerp(spark.ox, spark.tx, k);
  spark.y = lerp(spark.oy, spark.ty, k);
}
```

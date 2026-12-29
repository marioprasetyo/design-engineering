---
name: optical-button-padding
description: Apply optical alignment to buttons with leading or trailing icons and asymmetric glyphs like play triangles. Use when styling buttons, pills, or icon controls so they look visually balanced instead of geometrically lopsided.
---

# Optical button padding

Icons sit inside transparent glyph bounding boxes with curved edges and open corners. Giving both sides of an icon-plus-label button identical padding makes the icon side look noticeably wider.

## Rules

1. **Trim the icon side by 2–4px:**
   ```css
   .btn {
     padding-inline: 16px;
   }

   .btn-leading-icon {
     padding-inline-start: 12px;
     padding-inline-end: 16px;
   }

   .btn-trailing-icon {
     padding-inline-start: 16px;
     padding-inline-end: 12px;
   }
   ```
2. **Nudge asymmetric triangles toward their tip:**
   ```css
   .icon-play {
     transform: translateX(1.5px);
   }
   ```
3. **Use logical properties (`padding-inline-start` / `padding-inline-end`)** so optical padding mirrors cleanly in RTL layouts.

## Checklist

- [ ] Buttons with a leading icon use `2–4px` less leading padding than trailing padding.
- [ ] Buttons with a trailing icon use `2–4px` less trailing padding than leading padding.
- [ ] Circular Play icon buttons nudge the triangle `1.5–2px` toward its point.

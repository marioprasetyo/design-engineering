---
name: nested-radius-lab
description: Apply optical concentric border-radius math to nested cards, modals, and padded containers so inner and outer corners share one center of curvature. Use when nesting rounded surfaces inside padded containers.
---

# Optical nested border radius

When a rounded surface sits inside a padded container, reusing the same `border-radius` pinches the diagonal gap at every corner. Match the center of curvature instead.

## Rule

```css
--r-inner: max(0px, calc(var(--r-outer) - var(--pad)));
```

Or, building outward from an inner token:

```css
--r-outer: calc(var(--r-inner) + var(--pad) + var(--border-width, 0px));
```

## When to apply

- Nested cards, callouts, media frames, and segmented controls with an even inset `<= 24px`.
- Past `24px` of padding, or where padding is deliberately asymmetric, treat parent and child as independent surfaces.

## CSS pattern

```css
.card-outer {
  --r-outer: 24px;
  --pad: 16px;
  border-radius: var(--r-outer);
  padding: var(--pad);
}

.card-inner {
  border-radius: max(0px, calc(var(--r-outer) - var(--pad)));
}
```

## Checklist

- [ ] No padded parent and child share the same `rounded-*` utility when padding is `<= 24px`.
- [ ] Inner radius clamps cleanly at `0px` with `max(0px, ...)`.
- [ ] Border widths are included in the outer radius when a visible border frames the parent.

---
name: tabular-nums-race
description: Apply font-variant-numeric tabular-nums to timers, live counters, prices, and numeric table columns so changing digits never cause horizontal layout jitter. Use whenever rendering dynamic or column-aligned numbers.
---

# Tabular numbers

Proportional digits (`1` vs `8`) have different horizontal widths. Whenever a timer, counter, or live price updates in a proportional font, every adjacent label and icon shakes horizontally.

## Rule

Use the CSS property—not raw `font-feature-settings`—so it degrades cleanly on fallback fonts:

```css
.timer,
.counter,
.price-column {
  font-variant-numeric: tabular-nums;
}
```

In Tailwind CSS:

```html
<span class="tabular-nums">00:14.82</span>
```

## When to apply

- Timers, stopwatches, countdowns, and progress percentages.
- Prices, balances, KPI metrics, and numeric table columns.
- Leave prose figures (dates in paragraphs, headings, body copy) proportional.

## Checklist

- [ ] Every live-updating number uses `font-variant-numeric: tabular-nums` (`tabular-nums`).
- [ ] Numeric table columns align cleanly down the decimal point.
- [ ] Uses `font-variant-numeric`, not `font-feature-settings: "tnum" 1`.

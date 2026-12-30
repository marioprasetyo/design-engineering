---
name: text-wrap-balance
description: Eliminate single-word orphans and uneven line breaks by applying text-wrap balance to headings and text-wrap pretty to paragraphs.
---

# Balanced Text Wrap

## Rule
Default browser line wrapping (`text-wrap: wrap`) packs each line greedily, leaving awkward single-word orphans on the last line of headings, cards, and modal descriptions.

Apply both properties by semantic role:
- **`text-wrap: balance;`** on short headings, hero titles, card titles, and tooltips (up to ~6 lines) so line lengths equalize cleanly.
- **`text-wrap: pretty;`** on body paragraphs, descriptions, and empty states so the browser optimizes the final lines to prevent single-word orphans without over-narrowing the whole block.

```css
h1, h2, h3, .card-title {
  text-wrap: balance;
}

p, .card-description {
  text-wrap: pretty;
}
```

## Guardrails
- Never apply `text-wrap: balance` to long body copy (browsers cap it at ~6 lines and it makes long prose look overly narrow).
- Keep `text-wrap: balance` and `pretty` as progressive enhancements—older browsers fall back cleanly to standard wrapping with zero layout breakage.

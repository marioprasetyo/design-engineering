---
name: optical-rag
description: Typesetting rules for setting a calm, balanced right edge (rag) on ragged-right text in websites, Figma, slides, and print—eliminating widows, dents, and split phrases without changing words or forcing justification.
---

# Optical Rag Typesetting

A **rag** is the uneven edge of left-aligned text. A strong rag stays calm—lines end close to a gentle rhythm without dents, staircases, or lonely last words, while never looking artificially justified.

## 1. Hard Constraints (Never Break)
1. **Never alter copy.** Keep every word, contraction, and punctuation mark untouched. If you notice a typo, mention it separately.
2. **Never force justification.** No `text-align: justify` rivers or stretched spaces.
3. **Never leave a widow.** A paragraph must never end on a single word.
4. **Stay inside invisible spacing bounds.** Never exceed `±20` units of tracking (`±0.02em`) or `±20%` word spacing (`±0.05em`).
5. **Preserve the visual design.** Do not change typeface, size, weight, line-height, color, or column width.
6. **Measure in the real font.** Never guess line breaks from character counts in a different typeface.

## 2. When to Intervene (Diagnosis)
Leave a paragraph alone unless at least one defect appears:

| Defect | Threshold / Signal | Priority |
| :--- | :--- | :--- |
| **Widow** | 1 word alone on the final line | Fix first |
| **Stub** | Final line shorter than 25% of column width | High |
| **Dent / Overhang** | One line clearly indents or pokes out past both neighbors | High |
| **Spread > 8%** | Longest minus shortest body line exceeds 8% of column width | Medium |
| **Staircase / Wedge** | 3+ consecutive lines stepping inward or outward in one direction | Medium |
| **Dangling word** | Line ends on an orphaned short word (`a`, `an`, `the`, `of`, `in`, `to`, `Mr.`) | Low |

Set **body copy, intros, captions, pull quotes, and multi-line list items**. Skip buttons, nav labels, code blocks, tables, poetry, and text under ~8 words unless explicitly asked.

## 3. Order of Fixes (Least Invasive First)
1. **Fluid CSS first (web):**
   - Apply `text-wrap: pretty;` on body paragraphs (`p`) to prevent widows and smooth final lines.
   - Apply `text-wrap: balance;` on short headings (`h1`–`h3`, ≤ 4 lines).
2. **Non-breaking ties (`&nbsp;` / `\u00A0`):**
   - Bind the **last two words** of a paragraph to guarantee zero widows.
   - Tie dangling short articles (`a`, `an`, `the`) to the following word, and numbers to their units (`16\u00A0px`).
   - Limit ties to 2–3 short words so narrow mobile viewports never overflow horizontally.
3. **Line breaks (fixed-width layouts only):**
   - Prefer breaking after punctuation or clause boundaries.
   - On responsive pages with fixed desktop columns, gate `<br class="rag">` behind a media query and keep a normal space before it so mobile collapses cleanly:
     ```css
     br.rag { display: none; }
     @media (min-width: 1024px) { br.rag { display: inline; } }
     ```
4. **Micro-tracking & word spacing (final polish):**
   - Adjust individual lines within **`-0.02em` to `+0.02em`** (`±20` tracking units) and **`-0.05em` to `+0.05em`** word spacing (`±20%`).
   - Never place a heavily tightened line directly beside a loosely tracked line (keep adjacent-line delta ≤ `14` units).
   - Never apply hard breaks or per-line tracking to dynamic CMS or translated strings—stick to `text-wrap: pretty` + targeted `&nbsp;`.

## 4. Tool Mapping
- **Web / CSS:** `text-wrap: pretty` / `balance`, `&nbsp;`, scoped `letter-spacing` (`±0.02em`) & `word-spacing` (`±0.05em`). Verify at `375px`, `768px`, and `1440px`.
- **Figma:** Select text layer, keep font & frame width locked, tie widows/articles with `\u00A0`, adjust per-line letter spacing within `±2%` (`±20` units), verify no frame overflow.
- **InDesign / Print:** Soft returns (`Shift+Return`) + per-line tracking (`±20/1000 em`) and word spacing (`80%–120%`), max 2 consecutive hyphens.

## 5. Verification & Reporting
Before finishing, verify:
- Copy, links, bold/italic spans, and frame height are intact.
- Zero 1-word widows, zero dents/staircases, and body spread ≤ `8%`.
- Report briefly: which paragraphs were updated, before → after spread (`e.g. 22% → 5%`), max tracking applied (`e.g. ±14 of ±20`), and anything skipped because it was already balanced.

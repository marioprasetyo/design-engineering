---
name: editorial-layout
description: Lay out articles, landing pages, case studies and about pages like a printed magazine. Use when a page has a headline, some text and photos, when a layout looks like a generic centered stack, or when asked for an editorial, Swiss or magazine layout.
---

# Editorial layout

Most generated pages are a centered title, centered text and a row of equal cards. An editorial page uses the same content, but a few column lines decide where everything starts.

Work in this order: look at the content, pick one layout, place every piece on the grid, then check.

## 1. Look at the content

Write down what you really have. Don't invent copy, photos or facts to fill a layout.

- Headline: how many words, and where it breaks naturally
- Photos: how many, and which are tall or wide
- Text: one sentence strong enough to stand alone?
- Small facts: dates, names, places, credits

## 2. Pick one layout

| Layout | Use it when | How it works |
| --- | --- | --- |
| **Staggered** | The headline is 2 to 5 short words | Each line starts on a different column |
| **Stepped** | There are 3 or more photos of equal weight | Each photo drops by half a photo |
| **Cover** | One tall photo is clearly the best | The photo takes the page edge, the headline takes the rest |
| **Corners** | The headline splits into 2 or 3 parts | One photo runs from top to bottom, the words hold the corners |
| **Strip** | The photos belong together | They touch and run edge to edge, with the headline on one line below |
| **Quote** | One sentence is stronger than the photos | The sentence fills the page, the rest goes small |
| **Quiet** | The photo needs calm | One photo, one text size, and space |
| **Edges** | There are no good photos | Words push to both sides of the page, small text starts level with them |
| **Ledge** | There are 2 wide photos | The photos fill the width and the words stand on top of them |
| **Between** | There is 1 tall photo and 2 small ones | The small ones line up with its top and bottom, and a sentence sits in the gap |
| **Skyline** | The photos have different shapes | Different sizes stand on one line and fill all 12 columns |
| **Pairs** | Each part of the headline has its own photo | Every word stands beside its photo, and the pairs step down the page |

A layout doesn't have to show every photo. Leaving two out is often what makes it work.

One idea per page. Don't stagger the words and step the photos together.

## 3. Build the grid

Use 12 columns. Every piece starts on a column line. Keep the HTML in reading order and move pieces with CSS only.

```css
.canvas {
  container-type: size;
}

.page {
  --margin: 3.2cqi;
  --gap: 1.6cqi;
  --display: 12.2cqi; /* the headline follows the page */
  --small: max(0.6875rem, 1.25cqi);

  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-rows: minmax(0, 1fr);
  column-gap: var(--gap);
  padding: var(--margin);
}

/* Every piece shares one row. --x is the column, --w the width, --y the drop. */
.piece {
  grid-row: 1;
  grid-column: var(--x) / span var(--w);
  align-self: start;
  margin-block-start: var(--y, 0);
}

/* Staggered: gaps are multiples of the headline size */
.line-1 { --x: 1; --w: 6; }
.line-2 { --x: 4; --w: 6; --y: calc(var(--display) * 0.9); }
.line-3 { --x: 7; --w: 6; --y: calc(var(--display) * 1.8); }

/* The photo ends one gap before line 2 begins */
.photo-tall { --x: 1; --w: 3; align-self: end; }
```

This is for a page with a fixed shape, such as a hero or a slide. On a scrolling page, use real rows so text can grow, and keep the same columns. There, small text is body text: keep it at 16px or more.

## 4. Type

- **Two sizes.** Headline and small text, 6 to 10 times apart. Nothing in between.
- **One weight each.** A grotesque with character for the headline, a plain sans for small text, regular or medium. Size does the work. Use the project's own headline font. If it has none, Switzer Medium with Inter Regular works. Both are free, but load Switzer from Fontshare: its licence doesn't allow the files in a public repo.
- **Tight lines.** Line height `0.9` for the headline and `1.1` for short small text. Use `1.4` or more for long reading text.
- **Tight letters, only when large.** About `-0.025em` on the headline, which is `-3px` at 128px. Leave small text almost normal, or the words run together.
- **Align the letters, not the box.** Every letter has its own space on the left, so measure it and pull each line back by that amount. In Switzer Medium it is `0.029em` for T and `0.065em` for b. Trim the space above the tallest letters so text meets the top of the photo beside it.

### Line breaks

Small text sits beside hard photo edges, so a messy right edge shows.

- **Even right edge.** Every line except the last is close to the same length. Aim for within 10%.
- **No lonely last line.** It is at least 60% as long as the longest line, never one word.
- **No hanging small words.** Don't end a line on "a", "the", "and" or "with".
- **Set the text width, not the breaks.** Measure the real text in the real font, find the width that gives good breaks, and set it in `em` so it holds at every size. Let the text be narrower than its column.
- **Keep names whole.** Use a non-breaking space inside a name. Credits read best with one name on each line.

## 5. Space

- **Few lines.** Use 3 or 4 of the 12 column starts, and reuse them for words, photos and credits.
- **Edges meet.** At least one photo edge lines up with a text edge.
- **Use the right edge too.** Let a word or photo end exactly on the right margin. A page where everything starts on the left feels unfinished.
- **Line up with something in the photo.** Small text can start level with the horizon or a roof line.
- **Clear offsets.** Move things by a whole column, half a photo or a multiple of the headline line. A few pixels looks like a mistake.
- **Empty space is one area.** Leave a column or a corner fully empty. Don't spread it around as padding.
- **Nothing drawn.** No borders, rules, cards, shadows or rounded corners. If two things need separating, move them apart.

### Breaks to keep

Some layouts have one thing that is off on purpose. Don't tidy it up.

- **Staggered:** the tall photo runs off the bottom of the page.
- **Stepped:** the last photo is half as wide as the others.
- **Cover:** the photo ignores the margins on three sides.
- **Strip:** the photos touch, with no gap.
- **Corners:** the photo is as wide as its height needs, not a number of columns.
- **Quote:** a photo as tall as the letters ends the first line.
- **Ledge:** one word stands a line higher than the others.

One break per page. Two look like errors.

## 6. Small screens

Go to one column in reading order. Keep the large headline, and let the photos fill the width.

## 7. Check before you finish

- [ ] Every left edge is on a column line, except the one break
- [ ] No text touches or covers a photo at the narrowest and widest size
- [ ] The longest word fits on one line
- [ ] With CSS off, the page still reads in the right order
- [ ] Every photo has a credit if its licence needs one
- [ ] Nothing is centered just because you weren't sure where to put it

# Day 001 — Optical nested radius

- **Slug:** `nested-radius-lab`
- **Lab URL:** `http://localhost:3000/lab/nested-radius-lab`
- **Skill:** `skills/nested-radius-lab/SKILL.md`
- **Install:** `npx skills add marioprasetyo/design-engineering --skill nested-radius-lab`
- **Clip:** 16:9 · 8s · 60fps · visible cursor

---

## Shot Choreography (8s)

- `0.0s – 0.8s`: Start on `Same radius` with `Guides` on so the pinched corner is obvious.
- `0.8s – 2.5s`: Click `Optical concentric` — inner corner and center dot lock into place.
- `2.5s – 5.5s`: Drag `Outer radius` (`28 -> 38 -> 24`), then `Padding` (`12 -> 18 -> 12`).
- `5.5s – 7.5s`: Toggle `Same radius` -> `Optical concentric` once to close clean.

---

## X Caption Draft

day 001 / nested-radius-lab

Never reuse the same border-radius on nested cards.
Subtract padding from outer radius so both arcs share one center:

`border-radius: max(0px, calc(var(--r-outer) - var(--pad)))`

Install this rule for your agent:
`npx skills add marioprasetyo/design-engineering --skill nested-radius-lab`

---

## Reply (Live Lab)

Interactive lab + code: <your-vercel-url>/lab/nested-radius-lab

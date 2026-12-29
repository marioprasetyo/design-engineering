# Day 001 — Optical nested border radius

- **Slug:** `nested-radius-lab`
- **Lab URL:** `http://localhost:3000/lab/nested-radius-lab`
- **Target Clip:** 16:9 · 8 seconds · 60fps · visible macOS cursor

---

## Shot Choreography (8 Seconds)

- `0.0s – 0.8s`: Start on `Same radius` so the viewer sees the pinched corner & split center dots in the 2.4× loupe.
- `0.8s – 2.4s`: Click `Optical concentric` — watch the inner card corner & center dot snap into alignment.
- `2.4s – 5.2s`: Drag `Outer radius` (`28px -> 38px -> 22px`) smoothly, then drag `Padding` (`12px -> 18px -> 10px`).
- `5.2s – 7.2s`: Toggle back to `Same radius` briefly, then back to `Optical concentric` to end on the crafted state.
- `7.2s – 8.0s`: Hold resting frame.

---

## X Caption Draft (Recommended — Punchy Andreas/Mario Hybrid)

Design engineering tip: never reuse the same border-radius on nested cards.

If the outer card is `28px` with `12px` padding, the inner card should be `16px` so both corners share one center of curvature:

`border-radius: max(0px, calc(var(--r-outer) - var(--pad)))`

Day 001 of shipping one design engineering study every day.

---

## First Reply (Link + Code)

Interactive playground + CSS token formula: <your-vercel-url>/lab/nested-radius-lab

Repo: <your-github-repo-url>

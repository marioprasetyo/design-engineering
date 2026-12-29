# Design Engineering Lab — `@MarioPrstyo`

Daily design engineering experiments, interactive micro-interactions, CSS primitives, and design-system-in-code studies.

Built for zero-friction daily shipping: every experiment lives in a **2-column public craft gallery** (`/`) and opens in a **16:9 X Recording Studio** (`/lab/[slug]`) with clean capture mode, state reset, backdrop switching, and copyable code.

## Quickstart

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Daily Workflow

Create the next numbered experiment in one command:

```bash
pnpm new-day <slug> --title "Your Experiment Title" --category tip
```

Available categories: `tip` | `interaction` | `system` | `playful` | `ai-craft` | `compare`

This automatically:
1. Creates `src/experiments/00X-<slug>/index.tsx` (starter interactive component)
2. Creates `src/experiments/00X-<slug>/meta.ts` (metadata + code snippet)
3. Creates `src/experiments/00X-<slug>/post.md` (X caption draft + 16:9 recording checklist)
4. Registers the experiment in `src/experiments/registry.ts`

## Studio Shortcuts (`/lab/[slug]`)

| Key | Action |
| :--- | :--- |
| `C` | Toggle **Clean Capture Mode** (hides toolbar for crisp 16:9 screen recording) |
| `M` | Toggle **0.25× Slow-Mo QA Mode** (inspired by `interfaces.dev` Issue 10) |
| `R` | Reset / remount the experiment for a clean take |
| `B` | Cycle studio backdrop (`Light` / `Paper` / `Dark` / `Grid`) |
| `S` | Toggle live stage dimension badge (`16:9 · W×H`) |

## Structure

- [PLAN.md](./PLAN.md) — Research teardown (`@batukrskl`, `@andreaskruszaki`, `interfaces.dev` Issues 01–21, `@MarioPrstyo`), positioning, weekly rhythm, 30-day curriculum, and recording SOP.
- `src/app/page.tsx` — 2-column craft gallery with live previews and category filters.
- `src/app/lab/[slug]/page.tsx` — Dedicated 16:9 recording stage & snippet viewer.
- `src/experiments/` — Numbered daily experiments (`001-...`, `002-...`).
- `scripts/new-day.mjs` — Daily generator CLI.

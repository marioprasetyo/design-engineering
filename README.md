# Design Engineering — `@MarioPrstyo`

Daily design engineering studies, 16:9 recording studio, and installable agent skills (`npx skills`).

## Quickstart

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Daily Workflow

Scaffold the next study + its installable `SKILL.md` in one command:

```bash
pnpm new-day <slug> --title "Optical button padding" --category system
```

Categories: `tip` | `interaction` | `system` | `playful` | `ai-craft` | `compare`

This generates:
1. `src/experiments/00X-<slug>/index.tsx` — interactive component
2. `src/experiments/00X-<slug>/meta.ts` — metadata + snippet
3. `src/experiments/00X-<slug>/post.md` — X draft with `npx skills` install line
4. `skills/<slug>/SKILL.md` — installable agent skill (`npx skills add marioprasetyo/design-engineering --skill <slug>`)
5. Updates `src/experiments/registry.ts`

> Update `githubRepo` in `src/lib/site.ts` (and `GITHUB_REPO` in `scripts/new-day.mjs`) if you push under a different GitHub repo slug.

## Studio Shortcuts (`/lab/[slug]`)

| Key | Action |
| :--- | :--- |
| `C` | Toggle Clean Capture Mode (`16:9`) |
| `M` | Toggle `0.25×` Slow-Mo QA Mode |
| `R` | Reset take |
| `B` | Cycle backdrop (`Light` / `Paper` / `Dark` / `Grid`) |
| `S` | Toggle stage dimension badge |

## Structure

- [PLAN.md](./PLAN.md) — Reference teardown (`@batukrskl`, `@andreaskruszaki`, `interfaces.dev` Issues 01–21, `@MarioPrstyo`) and 30-day curriculum.
- `skills/<slug>/SKILL.md` — Installable agent skills per study (`npx skills add ... --skill <slug>`).
- `src/app/page.tsx` — 2-column gallery.
- `src/app/lab/[slug]/page.tsx` — 16:9 studio, `npx skills` install bar, and `Code / SKILL.md` viewer.
- `src/experiments/` — Daily interactive studies.

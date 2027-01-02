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
4. `skills/<slug>/SKILL.md` — installable agent skill (`npx skills add marioprasetyo/skills --skill <slug>`)
5. Updates `src/experiments/registry.ts`

Sync all skills to [`marioprasetyo/skills`](https://github.com/marioprasetyo/skills):

```bash
pnpm sync-skills
```

## Studio Shortcuts (`/lab/[slug]`)

| Key | Action |
| :--- | :--- |
| `Alt+C` | Toggle Clean Capture Mode (`16:9`) |
| `Alt+M` | Toggle `0.25×` Slow-Mo QA Mode |
| `R` | Reset take |
| `B` | Cycle backdrop (`Light` / `Paper` / `Dark` / `Grid`) |
| `S` | Toggle stage dimension badge |

## Deploy (Cloudflare)

This app exports cleanly to static files (`out/`) for Cloudflare Workers Static Assets / Cloudflare Pages:

```bash
pnpm wrangler login
pnpm run deploy
```

Or connect `marioprasetyo/design-engineering` directly in **Cloudflare Dashboard → Workers & Pages** (`Build command: pnpm build`, `Deploy command: pnpm wrangler deploy` or Pages output `out`).

## Structure

- [PLAN.md](./PLAN.md) — Reference teardown (`@batukrskl`, `@andreaskruszaki`, `interfaces.dev` Issues 01–21, `@MarioPrstyo`) and 30-day curriculum.
- `skills/<slug>/SKILL.md` — Installable agent skills per study (`npx skills add ... --skill <slug>`).
- `src/app/page.tsx` — 2-column gallery.
- `src/app/lab/[slug]/page.tsx` — 16:9 studio, `npx skills` install bar, and `Code / SKILL.md` viewer.
- `src/experiments/` — Daily interactive studies.

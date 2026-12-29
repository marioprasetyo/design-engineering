# Daily Design Engineering Plan — `@MarioPrstyo`

A repeatable system to study design engineering craft in public, ship one interactive 16:9 experiment on X every day, and compound every post into a live gallery + open-source repo.

---

## 1. Study of Reference Profiles & Craft Sources

### A. `@batukrskl` (Batuhan — `itsbatu.com/skills`)
- **Format:** `./engineering the design` daily drops shipping interactive micro-interactions & UX patterns packaged as reusable agent skills (`/responsive-strategy`, `/blended-strokes`, `/breadcrumb-trails`, `/dappled-light`, `/dust-deletes`, `/semantic-zoom`).
- **Visual craft:** Standardized **16:9** screen recordings (**8–10 seconds**) on a clean white/light-gray backdrop, centered rounded floating card with subtle shadow, occasional live spec badge (`860px`), and a **visible macOS cursor** demonstrating direct manipulation.
- **Why it works:** Every post ships an immediately stealable artifact (`SKILL.md`, zero-dep runtime, live demo). On practical CSS/layout skills, **bookmarks exceed likes** (`/responsive-strategy`: 1,967 likes / 2,637 bookmarks).

### B. `@andreaskruszaki` (Andreas — `andreas.vision`)
- **Format:** Tight **"Design engineering tip:"** micro-demos with exact inline CSS/code (`input:user-invalid`, `scrollbar-width: none`, `field-sizing: content`, `overscroll-behavior: contain`, `filter: drop-shadow`), mixed with playful UI explorations and Taste Notes.
- **Visual craft:** Standardized **16:9** clips (**5–9 seconds**), off-white backdrop, floating rounded card, visible cursor performing one crystal-clear interaction. Backed by a 2-column `#play/<slug>` gallery.
- **Why it works:** Instant 2-second visual payoff + exact copyable property = high bookmark velocity.

### C. `interfaces.dev` (Jakub Krehel — All 21 Issues Studied)
Your subscription to **Interfaces** gives you a complete, structured Design Engineering syllabus across **21 issues** plus companion agent skills and lint rules. Instead of guessing what to build each day, we turn the magazine's craft pillars into **original daily interactive playgrounds**:

- **The 5 Craft Pillars Across All 21 Issues:**
  1. **Color & Surface (Issues 02, 03):** Perceptual lightness in `OKLCH` vs `HSL`, `in oklab` / `in oklch` gradient color-space interpolation (fixing muddy gray dead-zones), conic gradients, semantic vs raw color tokens.
  2. **Interface Craft & Judgment (Issues 08, 12, 15, 17, 18, 19):** The 11 tactile polish rules (concentric radius, optical icon padding, layered shadows vs 1px borders, `-1px` 8% image outlines, `tabular-nums`, `balance`/`pretty`, interruptible transitions), *"Less is more"* restraint, Accessibility as craft (44×44 invisible hit areas, `:focus-visible`, `aria-live`, `prefers-reduced-motion`), Invisible craft (sidebar hover dead-zones, locales, latency), and the 27-question *"Can you tell the difference?"* taste test.
  3. **Motion & Gestures (Issues 04, 06, 07, 10, 11, 16):** Shared `layoutId` (and why it must live *outside* `AnimatePresence`), drag/swipe gestures with snap points & progressive reveal, the **4 Principles of Transition** (size-scaled Duration, tuned Ease-Out, inverse Scale `0.98→1`, `4–32px` directional Movement), auto-height morphing dialogs (`react-use-measure` + state machines), and **0.25× / 0.125× slow-motion QA**.
  4. **Typography on the Web (Issues 13, 14):** `.woff2` + `font-size-adjust` zero-CLS fallbacks, variable font axes (`wght`, `opsz`), OpenType features (`tnum`, `zero`, `ss01`, `cv11`), `60–75ch` measure, `text-box-trim`, underline `skip-ink` & `offset`, smart punctuation.
  5. **AI & Agent-First Design Systems (Issues 05, 09, 20, 21):** Codebase as single source of truth, 2-tier Atomic structure with one-way imports, predictable agent-greppable naming, 3-layer agent guidance (**Index** in `AGENTS.md` + **Skill** for *when* to use components + **Lint rules** like `no-raw-values` & `layout-only-classname`), visual verification, and Jakub's **"Would I tweet this?"** bar for sharing online.

- **4 Interactive Teaching Mechanics to Apply to Every Post:**
  1. **Before / After Comparison Toggles** (Issues 08, 17, 19): Let viewers click/watch `Naive` vs `Crafted` on the exact same component.
  2. **Anatomy & Redline Overlays** (Issues 08, 15, 21): Add a `Show guides` / `Show padding` / `Show hit targets` toggle (pink spacing callouts like Issue 21's `24` / `16` / `256×248` frame) so invisible craft becomes visually obvious on a compressed X feed.
  3. **`0.25×` Slow-Mo Inspection** (Issues 10, 16): Built directly into our studio (`M` key) — both for QA before shipping and for dramatic 8-second motion breakdown clips.
  4. **Learn-in-Public Attribution:** Never copy demos 1:1. Study the principle from `interfaces.dev`, build your **own original component** from scratch in this repo, and credit inspiration naturally when relevant (*"Studying Issue 16 on interfaces.dev made me rebuild..."*).

### D. `@MarioPrstyo` (Current Baseline & Unfair Advantage)
- **Already proven on your account:** Your Dec 27 thread (*"How To Design with your Agents"*) pulled **125 likes, 118 bookmarks, and 4,526 views** on 113 followers (~1:1 bookmark-to-like ratio, >39× follower reach). Issue 21 of `interfaces.dev` (*Building an agent-first design system*) maps **directly** to your strongest existing audience signal!
- **Your unfair advantage (Positioning):**
  > **Learning & Shipping Design Engineering in Public** — combining **Andreas's punchy 6–10s micro-demos** + **Batuhan's reusable code/agent artifacts** + **`interfaces.dev`'s deep craft curriculum** + **your Agent-First Design Systems perspective**.

---

## 2. Day 0 Profile & Distribution Checklist

Before Day 001 goes live, tighten the funnel on `x.com/MarioPrstyo`:

- [ ] **Fix bio typo:** `"bulding my journey"` -> `"building my journey"`.
- [ ] **Suggested bio:**
  `Design Engineer @alifdotbuild · Daily design engineering lab (craft + agent-first systems) · Building @nomibuild`
- [ ] **Link your deployed gallery** (Vercel deployment of this repo) in your X profile website field.
- [ ] **Language strategy:**
  - **Main daily demo posts:** Crisp **English** (2–4 lines max) to plug into the global design-engineering timeline (`@batukrskl`, `@andreaskruszaki`, `@jakubkrehel`, `@emilkowalski_`).
  - **Replies / deeper breakdowns / founder notes:** Keep **Indonesian** (or bilingual) where your local Jakarta builder community already engages heavily.
- [ ] **Pin update (after Day 007):** Pin a 10-second Week 1 montage clip linking to your live gallery + GitHub repo.

---

## 3. Weekly Content Rhythm (Anti-Burnout Rotation)

Rotate formats across the week so ideation takes <5 minutes:

| Day | Pillar | Core Source | Visual Mechanic |
| :--- | :--- | :--- | :--- |
| **Mon** | **Interface Polish / CSS Primitive** | Andreas + Issues 08, 18 | Live slider or `Before / After` toggle + 1-line CSS |
| **Tue** | **Motion & Gestures** | Issues 04, 06, 07, 10, 16 | `1×` vs `0.25×` slow-mo toggle (`M`) + spring physics |
| **Wed** | **Design System & Color/Type** | Mario Signature + Issues 02, 03, 13, 14 | Pink redline/spec overlay + live token formula |
| **Thu** | **Playful / Compound UI** | Andreas + Issues 11, 20 | Tactile multi-step component or playful interaction |
| **Fri** | **Agent-First Craft / Rule** | Batu + Mario + Issues 05, 21 | Interactive demo + copyable `AGENTS.md` / lint rule |
| **Sat** | **"Can You Tell the Difference?"** | Issue 19 + Issue 17 | Split A/B visual taste test + invisible craft reveal |
| **Sun** | **Weekly Craft Log** | Issue 09 | Lighter day: recap grid + Indonesian/EN reflection thread |

---

## 4. 30-Day Curriculum Roadmap (Mapped to `interfaces.dev` + X Craft)

### Week 1 — Foundational Interface Polish *(Issues 08, 18, 19)*
| Day | Slug | Pillar | Source | Concept & Visual Hook |
| :--- | :--- | :--- | :--- | :--- |
| **001** | `nested-radius-lab` | Wed · System | Issue 08, 18 | **Optical nested border radius** (`R_in = R_out - pad`) + 2.4× corner loupe *(built & ready)* |
| **002** | `optical-button-padding` | Mon · Polish | Issue 08, 19 | **Optical vs geometric icon-button padding** with pink redline `Show Padding` overlay |
| **003** | `shadow-vs-border` | Wed · System | Issue 08, 18 | **Layered `box-shadow` vs flat 1px border** + `-1px` 8% image outline on light & dark surfaces |
| **004** | `text-wrap-balance-pretty` | Mon · CSS | Issue 08, 14 | **`text-wrap: balance` & `pretty`** with live card-width drag handle stopping orphan words |
| **005** | `tabular-nums-race` | Sat · Compare | Issue 08, 19 | **Proportional vs `tabular-nums`** live stopwatch & price counter race (zero horizontal jitter) |
| **006** | `tactile-press-physics` | Tue · Motion | Issue 18 + Emil | **Why buttons feel dead without `scale(0.97)`** at 150ms strong ease-out + `0.25×` slow-mo |
| **007** | `week-01-recap` | Sun · Log | Issue 09 | Week 1 craft gallery tour (6 live studies + open-source lab launch) |

### Week 2 — Color, Gradients & Surface Craft *(Issues 02, 03, 18, 21)*
| Day | Slug | Pillar | Source | Concept & Visual Hook |
| :--- | :--- | :--- | :--- | :--- |
| **008** | `oklch-vs-hsl-lightness` | Wed · Color | Issue 02 | **OKLCH vs HSL button row** — dragging Hue keeps perceived brightness constant in OKLCH |
| **009** | `gradient-color-spaces` | Mon · CSS | Issue 03, 19 | **Fixing muddy gray gradient dead-zones** (`in srgb` vs `in oklab` vs `in oklch` live switcher) |
| **010** | `dark-elevation-rings` | Wed · System | Tactile + Issue 18 | **Why shadows vanish in dark mode** — 0.5px surface rings + step-shifted dark neutral fills |
| **011** | `conic-passkey-ring` | Thu · Playful | Issue 03, 11 | **GPU-accelerated rotating `conic-gradient` passkey beam** on a tactile dark auth card |
| **012** | `semantic-token-guard` | Fri · AI Craft | Issue 18, 21 | **Raw (`--blue-500`) vs Semantic (`--accent-solid`) tokens** + copyable `no-raw-values` agent rule |
| **013** | `theme-switch-flash-fix` | Sat · Compare | Issue 18 | **Stopping sloppy color-transition lag during dark/light toggle** by disabling transitions on switch |
| **014** | `week-02-recap` | Sun · Log | Issue 09 | Week 2 color & surface recap + top bookmarked takeaways |

### Week 3 — Motion Physics, Transitions & Gestures *(Issues 04, 06, 07, 10, 16)*
| Day | Slug | Pillar | Source | Concept & Visual Hook |
| :--- | :--- | :--- | :--- | :--- |
| **015** | `popover-origin-aware` | Tue · Motion | Issue 16, 18 | **Trigger-aware `transform-origin`** (`Top Left / Center / Bottom Right`) vs jarring center pop |
| **016** | `interruptible-vs-keyframes` | Sat · Compare | Issue 08, 19 | **Rapid-clicking an animation:** smooth interruptible CSS transition vs restarting `@keyframes` |
| **017** | `contextual-icon-morph` | Tue · Motion | Issue 08, 18 | **Optimistic copy-to-tick morph** (`opacity` + `scale 0.25→1` + `blur 4px→0`) at `1×` and `0.25×` |
| **018** | `shared-layout-pitfall` | Wed · System | Issue 04 | **Shared `layoutId` pill tabs** + why wrapping `layoutId` inside `AnimatePresence` breaks it |
| **019** | `four-principles-transition` | Tue · Motion | Issue 16 | **Jakub Antalik's 4 Transition Principles** (Size-scaled duration + inverse scale `0.98→1` + 4–32px travel) |
| **020** | `ios-swipe-action-row` | Thu · Playful | Issue 06 | **iOS swipe-to-action row** (`useMotionValue`, `44px/88px` progressive reveal, snap points, clip-path trash) |
| **021** | `week-03-recap` | Sun · Log | Issue 09, 10 | Week 3 motion recap + Indonesian thread on why you must review every animation at `0.25×` |

### Week 4 — Typography, Layout & Compound Components *(Issues 11, 13, 14, 17)*
| Day | Slug | Pillar | Source | Concept & Visual Hook |
| :--- | :--- | :--- | :--- | :--- |
| **022** | `variable-font-opentype` | Wed · Type | Issue 13 | **Variable font `wght` + `opsz` sliders** & OpenType toggles (`tnum`, `zero`, `cv11`) |
| **023** | `zero-cls-font-fallback` | Mon · CSS | Issue 13 | **Eliminating font-swap layout jump** using `font-size-adjust` fallback matching |
| **024** | `morphing-height-dialog` | Thu · Playful | Issue 11 | **Auto-height multi-step sign-in dialog** (`ResizeObserver` measured height + step state machine) |
| **025** | `proximity-and-scroll-margin` | Wed · System | Issue 18 | **2× grouping spacing rule (redline overlay)** + `scroll-margin-top` sticky-header anchor fix |
| **026** | `sidebar-hover-deadzone` | Sat · Compare | Issue 17 | **Invisible Craft:** fixing hover flicker in sidebar item gaps (`Show hit zones` overlay) |
| **027** | `smart-underlines-punctuation` | Mon · CSS | Issue 14, 18 | **Typographic details:** `text-underline-offset`, `skip-ink: auto`, and smart punctuation (`“…”` / `—`) |
| **028** | `week-04-recap` | Sun · Log | Issue 09 | Week 4 typography & layout recap |

### Week 5 — Invisible Craft, Accessibility & Agent-First Systems *(Issues 12, 15, 17, 19, 20, 21)*
| Day | Slug | Pillar | Source | Concept & Visual Hook |
| :--- | :--- | :--- | :--- | :--- |
| **029** | `invisible-hit-areas-a11y` | Fri · AI Craft | Issue 15, 17 | **44×44px invisible hit targets** (`::after` expander) + `prefers-reduced-motion` crossfade + `:focus-visible` |
| **030** | `agent-first-system-blueprint` | Sun · Flagship | Issue 12, 21 | **Agent-First Design System Inspector** (Figma-style redlines + `AGENTS.md` index + lint rules + 30-day showcase) |

---

## 5. Pre-Post Craft Gate (From `interfaces.dev` Issues 09, 10, 12, 15)

Before exporting any daily clip, pass these 4 checks in 60 seconds:

1. **The `0.25×` Slow-Mo Test (Issue 10):** Press **`M`** in the studio to drop playback to `0.25×`. Watch for flickering opacity, mismatched corner radii, layout jumps, or spring overshoot hitting a track edge.
2. **The Subtraction Check (Issue 12):** Ask *"What is one border, label, shadow, or animation I can delete without losing clarity?"* Delete it.
3. **The Accessibility Check (Issue 15):** Tab through the demo once (`:focus-visible` clean?), verify controls feel responsive on press, and check contrast on the actual surface behind text.
4. **The "Would I Tweet This?" Bar (Issue 09):** Does the first 2 seconds visually show *why* this detail matters—even with sound off on a small phone screen? If not, add a `Before / After` toggle or a redline/zoom lens.

---

## 6. Daily 60-Minute Workflow

1. **Read & Pick (5 min):** Review the day's principle from `interfaces.dev` or your roadmap above.
2. **Scaffold (1 min):**
   ```bash
   pnpm new-day <slug> --title "Optical button padding" --category system
   ```
3. **Build in the Studio (35–40 min):**
   - Run `pnpm dev` and open `http://localhost:3000/lab/<slug>`.
   - Build ONE focused interactive study inside `src/experiments/<day>-<slug>/index.tsx`.
   - Include at least one teaching lever: `Before / After` toggle, `Show guides` redline overlay, slider, or `0.25×` slow-mo check.
4. **QA & Record the 16:9 Clip (5–8 min):**
   - Press **`M`** to inspect at `0.25×` slow-mo (fix any micro-jank).
   - Pick backdrop (`B`: `Light` for crisp daytime craft, `Dark` for dark-mode / redline studies).
   - Press **`C`** for **Clean Capture Mode** (locks exact `16:9` frame).
   - Press **`R`** between takes to reset state cleanly.
   - Record **6–10 seconds at 60fps** with a **visible macOS cursor**:
     - `0.0s–0.7s`: calm resting state
     - `0.7s–6.5s`: 1–2 deliberate, unhurried interactions
     - `6.5s–8.5s`: settle cleanly on the crafted state
5. **Ship & Post (5–10 min):**
   - Edit `src/experiments/<day>-<slug>/post.md`, copy caption.
   - Upload native 16:9 MP4 to X. Put the live `/lab/<slug>` link + GitHub link in the **first reply**.
   - Commit & push (`git push` -> auto-deploys on Vercel).

---

## 7. Proven X Caption Templates (With `npx skills` Distribution)

Every daily experiment auto-generates `skills/<slug>/SKILL.md` so anyone designing with Claude, Cursor, Codex, or Antigravity can install your craft rule in one command:

```bash
npx skills add marioprasetyo/design-engineering --skill <slug>
```

Keep gallery & post copy razor-short (max 1 line, zero eyebrow filler, zero AI fluff).

### Template A — Daily Drop + Agent Skill (Primary Format)
```text
day 001 / <slug>

<1-line problem -> rule>

`<exact CSS/code>`

Install for your agent:
`npx skills add marioprasetyo/design-engineering --skill <slug>`
```

### Template B — Andreas Style (Punchy CSS / Craft Tip)
```text
Design engineering tip: <what breaks in most UIs>

<1-line explanation of the fix> `<exact CSS/property>`

Skill: `npx skills add marioprasetyo/design-engineering --skill <slug>`
```

### Template C — Interfaces / Taste Comparison
```text
Can you tell the difference?

Left: <naive implementation>
Right: <crafted implementation>

<1-line principle>. Install as an agent skill:
`npx skills add marioprasetyo/design-engineering --skill <slug>`
```

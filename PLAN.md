# Daily Design Engineering Plan — `@MarioPrstyo`

A repeatable system to ship one high-craft Design Engineering experiment on X every day, backed by a live interactive gallery and public GitHub repo.

---

## 1. Study of Reference Profiles

### `@batukrskl` (Batuhan — `itsbatu.com/skills`)
- **Format:** `./engineering the design` series dropping interactive micro-interactions & UX patterns packaged as reusable agent skills (`/responsive-strategy`, `/blended-strokes`, `/breadcrumb-trails`, `/dappled-light`, `/dust-deletes`, `/semantic-zoom`).
- **Visual craft:** Standardized **16:9** screen recordings (**8–10 seconds**) on a clean white/light-gray backdrop, centered rounded floating card with subtle shadow, occasional live spec badge (`860px`), and a **visible macOS cursor** demonstrating direct manipulation.
- **Copy pattern:** Minimalist lowercase template:
  ```text
  ./engineering the design
  new skill
  /<slug>

  <1-line experiential hook>
  this skill gives your agent <what it builds>.
  ```
- **Why it works:** Every post gives away an immediately reusable artifact (`SKILL.md`, zero-dep code, live demo). On practical layout/CSS drops, **bookmarks exceed likes** (`/responsive-strategy`: 1,967 likes / 2,637 bookmarks).

### `@andreaskruszaki` (Andreas — `andreas.vision`)
- **Format:** Tight **"Design engineering tip:"** demos showing native CSS/UI craft (`input:user-invalid`, `scrollbar-width: none`, `field-sizing: content`, `overscroll-behavior: contain`, `filter: drop-shadow`) mixed with playful UI concepts (Google Maps walking radius, destructible CD player, rent swipe card) and occasional Taste Notes.
- **Visual craft:** Standardized **16:9** clips (**5–9 seconds**), off-white backdrop, floating rounded card, visible cursor performing one crystal-clear interaction. Backed by a 2-column `#play/<slug>` craft gallery.
- **Copy pattern:** Punchy 2-line problem → exact inline CSS/code solution:
  ```text
  Design engineering tip: <exact UI flaw you're fixing>

  <1-sentence explanation> `<exact CSS/code>`
  ```
- **Why it works:** Zero fluff—the viewer understands the visual improvement within 2 seconds and bookmarks the exact one-liner to use at work.

### `@MarioPrstyo` (Baseline & Unfair Advantage)
- **What is already working:** Your Dec 27 thread (*"How To Design with your Agents"*) pulled **125 likes, 118 bookmarks, and 4,526 views** with 113 followers (~1:1 bookmark-to-like ratio). Your audience strongly responds to **design systems in code, tokens, design guards, and AI-assisted UI engineering**.
- **What is missing right now:**
  1. **No consistent visual stage** — mixing raw local-dev browser captures (`127.0.0.1:5173`) and long vertical clips (`02:52`) instead of crisp 6–10s 16:9 studio demos.
  2. **No compounding craft gallery** — posts disappear down the timeline instead of building a linked portfolio on your profile.
  3. **No zero-friction daily scaffold** — starting from scratch each day kills streaks by Day 5.
- **Your unfair advantage (Positioning):**
  > Combine **Andreas's punchy 6–10s micro-demos** + **Batuhan's reusable code/agent artifacts** + **your Design-Systems-in-Code perspective** (`tokens`, `tactile elevation`, `optical alignment`, `AI-ready UI primitives`).

---

## 2. Day 0 Profile & Distribution Checklist

Before Day 001 goes live, tighten the funnel on `x.com/MarioPrstyo`:

- [ ] **Fix bio typo:** `"bulding my journey"` -> `"building my journey"`.
- [ ] **Suggested bio:**
  `Design Engineer @alifdotbuild · Shipping daily design engineering experiments · Building @nomibuild`
- [ ] **Link your deployed gallery** (e.g. Vercel deployment of this repo) in your X profile website field.
- [ ] **Language strategy:**
  - **Main daily demo posts:** Short, scannable **English** (2–4 lines max) so you reach the global design-engineering community and get reposted/bookmarked alongside Batu, Andreas, Emil, and Rauno.
  - **Replies / threads / founder notes:** Keep **Indonesian** (or bilingual) for deeper explanations, behind-the-scenes context, and your local Jakarta builder network.
- [ ] **Pin update (after Day 007):** Pin a 10-second compilation clip or your best-performing demo linking directly to the live gallery + GitHub repo.

---

## 3. Weekly Content Rhythm (Anti-Burnout Rotation)

Rotate formats across the week so ideation takes <5 minutes:

| Day | Pillar | Style Inspiration | Deliverable |
| :--- | :--- | :--- | :--- |
| **Mon** | **CSS / Native Primitive Tip** | Andreas | 1 native CSS/HTML rule that replaces JS (`:user-invalid`, `field-sizing`, `text-wrap: balance`) |
| **Tue** | **Tactile Micro-Interaction** | Emil / Batu | Press scale, spring pill, copy-to-tick morph, popover origin, interruptible state |
| **Wed** | **Design System in Code** | Mario Signature | Nested radius math, dark-mode ring elevation, 12-step neutral tokens, contrast guard |
| **Thu** | **Playful UI Exploration** | Andreas | Tactile scrubber, radial action wheel, dynamic island pill, magnetic dial, card physics |
| **Fri** | **Agent-Ready Craft / Rule** | Batu + Mario | Interactive demo + copyable prompt/rule snippet for Claude / Cursor / Antigravity |
| **Sat** | **Generic AI UI vs Craft** | Before / After | Split toggle comparing default AI output vs intentional design engineering |
| **Sun** | **Weekly Craft Log** | Recap | Lighter day: 1 visual recap post or short Indonesian thread linking all 6 live demos |

---

## 4. 30-Day Ship Roadmap

| Day | Slug | Pillar | Concept & Visual Hook |
| :--- | :--- | :--- | :--- |
| **001** | `nested-radius-lab` | Wed · System | **Optical nested border-radius** (`R_inner = R_outer - padding`) with Naive vs Concentric toggle & corner zoom |
| **002** | `tactile-press-physics` | Tue · Motion | Why buttons feel dead without `scale(0.97)` + 150ms strong ease-out vs default CSS |
| **003** | `user-invalid-form` | Mon · CSS | Stop yelling red on load — `:user-invalid` + subtle spring shake only after blur/submit |
| **004** | `dark-elevation-rings` | Wed · System | Why drop shadows vanish in dark mode — 0.5px surface rings + step-shifted fills |
| **005** | `copy-morph-button` | Tue · Motion | Optimistic copy-to-tick icon morph with zero layout shift (no noisy toast needed) |
| **006** | `generic-vs-tactile-card` | Sat · Compare | Same pricing/status card: default AI prompt output vs tactile tokens & hierarchy |
| **007** | `week-01-recap` | Sun · Log | Week 1 gallery tour (6 live experiments + repo launch) |
| **008** | `field-sizing-auto-grow` | Mon · CSS | Auto-growing `<textarea>` and inline inputs in 1 line of CSS (`field-sizing: content`) |
| **009** | `popover-origin-aware` | Tue · Motion | Popovers scaling from their trigger corner (`transform-origin`) vs awkward center pop |
| **010** | `tabular-nums-counter` | Wed · System | Stopping horizontal jitter in live counters & prices with `font-variant-numeric: tabular-nums` |
| **011** | `scrubbable-number-input` | Thu · Playful | Figma-style drag-to-scrub numeric input with Shift precision modifier |
| **012** | `agent-design-guard-prompt` | Fri · AI Craft | Interactive checklist & copyable `DESIGN.md` rule that stops agents from shipping purple glows |
| **013** | `easing-curve-arena` | Sat · Compare | Side-by-side race: CSS `ease-in` vs `ease-out` vs `cubic-bezier(0.23, 1, 0.32, 1)` at identical 240ms |
| **014** | `week-02-recap` | Sun · Log | Week 2 recap + top bookmarked learnings |
| **015** | `overscroll-contain-sheet` | Mon · CSS | Locking background scroll bleed inside drawers & modals with `overscroll-behavior: contain` |
| **016** | `spring-segmented-pill` | Tue · Motion | Sliding segmented control with bounded bounce (`bounce: 0.12`) so it never hits the track wall |
| **017** | `optical-icon-alignment` | Wed · System | Why geometrically centered play icons & leading button icons look crooked (-2px optical inset) |
| **018** | `magnetic-dock-rail` | Thu · Playful | Spring-interpolated macOS-style dock using `useSpring` + pointer velocity |
| **019** | `token-step-shifter` | Fri · AI Craft | Interactive 12-step neutral ramp where controls automatically inherit fill/ring from their parent |
| **020** | `modal-vs-scale-zero` | Sat · Compare | Why scaling dialogs from `0.96` + fade feels physical while `scale(0)` feels toy-like |
| **021** | `week-03-recap` | Sun · Log | Week 3 recap + Indonesian breakdown thread of your build workflow |
| **022** | `scroll-mask-fades` | Mon · CSS | Soft edge fades on horizontal tag bars using CSS `mask-image` instead of hardcoded overlays |
| **023** | `hold-to-confirm-delete` | Tue · Motion | Destructive hold-to-confirm button with progress clip-path & spring cancel on early release |
| **024** | `focus-ring-contrast` | Wed · System | Designing a single `:focus-visible` ring that passes 3:1 contrast on light, wells, and dark mode |
| **025** | `sound-waveform-scrubber` | Thu · Playful | Interactive audio/timeline scrubber with hovering timestamp pill & subtle haptic tick visual |
| **026** | `reduced-motion-switch` | Fri · AI Craft | Live `prefers-reduced-motion` previewer turning travel/blur animations into crisp 150ms crossfades |
| **027** | `empty-state-craft` | Sat · Compare | Noisy illustrated empty state vs calm 2-line actionable empty state |
| **028** | `week-04-recap` | Sun · Log | Week 4 recap |
| **029** | `interruptible-drawer` | Tue · Motion | Catching a spring drawer mid-close vs CSS keyframes jumping back to 0 |
| **030** | `day-30-craft-retrospective` | Sun · Flagship | 30 days of Design Engineering: interactive index, stats, open-source template & pinned thread |

---

## 5. Daily 60-Minute Workflow

1. **Scaffold (1 min):**
   ```bash
   pnpm new-day <slug> --title "Optical nested border radius" --category system
   ```
2. **Build in the Studio (35–45 min):**
   - Run `pnpm dev` and open `http://localhost:3000/lab/<slug>`.
   - Build ONE focused interactive state change inside `src/experiments/<day>-<slug>/index.tsx`.
   - Keep text minimal, zero fake filler data, and crisp tactile elevation.
3. **Record the 16:9 Clip (5 min):**
   - Choose backdrop in the studio bar (`Light` for crisp Batu/Andreas clarity, `Dark` for your signature dark-mode drops).
   - Press **`C`** for **Clean Capture Mode** (hides chrome, locks exact `16:9` frame).
   - Press **`R`** between takes to reset component state cleanly.
   - Record **6–10 seconds at 60fps** with a **visible macOS cursor**:
     - `0.0s–0.7s`: resting state (let the eye read the component)
     - `0.7s–6.5s`: 1–2 deliberate, unhurried interactions
     - `6.5s–8.5s`: settle cleanly (or toggle back for a seamless loop)
4. **Ship & Post (5–10 min):**
   - Edit `src/experiments/<day>-<slug>/post.md`, copy caption.
   - Upload native 16:9 MP4 to X. Put the live gallery demo link + GitHub link in the **first reply** (keeps main video post high-reach while rewarding bookmark clickers).
   - Commit & push (`git push` -> auto-deploys on Vercel).

---

## 6. Proven X Caption Templates

### Template A — Andreas Style (CSS / Craft Tip)
```text
Design engineering tip: <what breaks in most UIs>

<1-line explanation of the fix> `<exact CSS/property>`
```

### Template B — Batuhan Style (Daily Series / Reusable Artifact)
```text
day 001 / design engineering

<slug>

<1-line experiential hook about why it feels better>
interactive playground + code in the reply ↓
```

### Template C — Mario Signature (Before / After + System Rule)
```text
Small detail that separates generic AI UI from crafted software:

<1-sentence principle>

Left: <naive implementation>
Right: <crafted implementation>
```

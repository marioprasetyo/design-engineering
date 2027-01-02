# 007 Kill AI Slop: notes for the next session

Last updated 3 January 2027. Start here, then read [TASTE.md](TASTE.md).

To start, tell the new session: "Read docs/007-versions/NOTES.md and continue with step 1."

## In a cloud session

Open the repo `marioprasetyo/design-engineering` on the branch **`feat/007`**. Everything for 007 is there.

1. `pnpm install`, then `pnpm dev` for localhost:3000.
2. The pictures and videos need Chrome and ffmpeg. If they aren't in the usual Mac places, say where they are: `export CHROME_PATH=/path/to/chrome FFMPEG_PATH=/path/to/ffmpeg`
3. Switzer comes from api.fontshare.com. If the cloud can't reach it, pictures show another font. Then don't use them for the post.
4. The shaders need WebGL. Without a graphics card Chrome draws them slowly, so give recordings more time and compare one picture with `before-after/final` first.

## What 007 is

Day 007 of the daily design engineering series on X. Two parts:

- **The page** `/lab/kill-ai-slop`: one messy bakery sales screen, cleaned in six passes. The design and the motion are approved. Don't redesign them.
- **The skill** `kill-ai-slop`: rules any agent can use to clean up any interface, plus a file with shaders. The shaders belong in the skill, not as switches on the page.

For the post there are before/after pictures of four made-up products: Oatbank (bank), Fernpost (pricing), Sleeperline (night train), Kilnroom (studio settings).

## Where things stand

| Part | State |
| --- | --- |
| Page design and motion | Approved |
| Before/after pictures | Done, light and dark, in `docs/007-versions/before-after/final` |
| Skill rules and shader file | Rewritten to match the approved screens. Not proven on new screens yet |
| Skill tests | Not finished. See step 1 |
| Thumbnail | Updated with the orange pixel corner. The gallery shows the video, so it is only the fallback |
| Page videos | New ones with the final look are in `docs/007-versions/new-videos`, but with a glitch. The page still uses the old ones. See step 3 |
| Post text | Draft in `src/experiments/007-kill-ai-slop/post.md`. Doesn't mention the before/after pictures yet |
| Full build | Passes, tested on a fresh copy from GitHub on 3 January. Run it again after changes |
| GitHub | On the branch `feat/007`. Not on `main`, not deployed. The repo is public |

## What to do next

### 1. Finish the two skill tests

Give each screen to a fresh agent that only knows the skill. Then look at the result and at what the agent found unclear.

- Folder: `docs/007-versions/skill-test-2`. It has both screens (`parcel/before.html`, `energy/before.html`), a copy of the skill in `skill/`, and `pic.cjs` for pictures.
- Work inside that folder, because the scripts need the `node_modules` of this repo. First copy the newest `skills/kill-ai-slop/*` into its `skill/`.
- Pictures: `node pic.cjs parcel` and `node pic.cjs energy 390 844`, run inside that folder. They need `after.html` next to `before.html`.
- Ask each agent for a list of every place where the skill was unclear, contradicted itself, missed something or made the result worse, with the exact words.

The parcel test was stopped after it had drawn a full result in three materials. It is in `workbench/parcel-half-done`, and it looks good. The energy test had nothing yet.

### 2. Fix the skill

Already seen in the parcel result:

- **Wide gaps in numbers.** "14 : 00" and "3 , 150". The skill asks for `tabular-nums`, and in some fonts that also widens commas and colons. Say: only in columns of numbers that line up, never in a title or a sentence.
- **Same material as the bank.** It chose engraved lines, which the bank already has. Check whether the agent could have known, since it saw only one product.

Keep the skill in our own words, for any kind of product, and don't tie it to the bakery.

### 3. Fix the black corners, then put the new videos on the page

- In the light video, the two top corners turn black during each move. The old video has this too.
- The live page looked right in the three moments checked, so it is probably the way the recorder takes pictures of the rounded stage while parts move. That is not proven.
- See it again: `python3 docs/007-versions/workbench/page/corner.py docs/007-versions/new-videos/kill-ai-slop-light.mp4`. Every number should stay at 224. A 0 is a black corner.
- Look at the live page: `node docs/007-versions/workbench/page/cor.cjs`
- Record, both can run at the same time, about one minute each:
  - `node scripts/record-day.mjs kill-ai-slop --theme light`
  - `node scripts/record-day.mjs kill-ai-slop --theme dark`
- They land in `recordings/`, which is not in Git. Copy them to `public/videos/` once the corners are right.

### 4. Finish the post and the build

- Update `post.md`, then run `pnpm typecheck` and `pnpm build`. The build and the dev server share the `.next` folder, so stop the dev server first or build in a copy.
- Show the result on localhost:3000 before anything goes out.

### 5. Publish, only when asked

The usual order: commit, push to `main`, `pnpm sync-skills`, `pnpm run deploy`. A push alone doesn't deploy.

## Where the files are

| What | Where |
| --- | --- |
| Skill | `skills/kill-ai-slop/SKILL.md`, `skills/kill-ai-slop/materials.js` |
| Page | `src/experiments/007-kill-ai-slop/` |
| Recorder | `scripts/record-day.mjs` |
| The four approved screens, editable | `docs/007-versions/workbench/four/` |
| The messy versions | `docs/007-versions/workbench/{bank,pricing,settings,travel}/before.html` |
| Make the before/after pictures again | `node docs/007-versions/workbench/final.cjs bank` (or `pricing`, `settings`, `travel`, nothing for all). They land in `workbench/final` |
| Draw the thumbnail | `node docs/007-versions/workbench/page/thumb.cjs` |
| Logos | `docs/007-versions/before-after/own-shaders/logos/` |
| Older and rejected versions | the rest of `docs/007-versions/` |

## What was decided

Ask before changing any of these.

- **First the pattern people know, then clean, then beautiful.** A tidy screen that could belong to any company is "too plain".
- **One large shader with clean edges for each product**, and another material for each: bank engraved lines, pricing printed squares, train grain, settings ribbed glass.
- **No drawn objects and no gimmicks.** No wheels, beds or vans.
- **Say one amount, and put the rest behind a chevron.** The budget card shows "€216 left", the bar and what it went to.
- **Round icon buttons on a shader are blurred**, so the lines don't run through the icon. Cards and panels stay solid.
- **About 24px between rows** people scan. An explanation stands right under its setting, details are menus.
- **Pricing has only its title**, no logo.
- **Field borders are thin and soft.** Large type is regular weight.
- **On the bakery page:** gray left side, white right side, no shadow, no floating window. Orange only on marks and words. The pixel corner stays small and low. Parts travel to their new place, no sliding screen.

## Be careful

- The **accessibility fixes for the whole site** are a commit of their own on this branch. They started with the first idea for 007 and change the keys in the studio to Alt+C and Alt+M. Whether they go live together with 007 is still open, so ask before merging to `main`.
- The repo is public. Other people's reference pictures and the notes for 006 stay out of it.
- Font files never go into the repo. Switzer loads from Fontshare.
- Commit, push and deploy only when asked.

## Not checked yet

Safari, real phones, screen readers, and phone versions of the pricing, train and settings screens.

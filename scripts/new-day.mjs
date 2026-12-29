#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const EXPERIMENTS_DIR = path.join(ROOT, "src", "experiments");
const SKILLS_DIR = path.join(ROOT, "skills");
const REGISTRY_FILE = path.join(EXPERIMENTS_DIR, "registry.ts");
const GITHUB_REPO = "marioprasetyo/design-engineering";

const VALID_CATEGORIES = [
  "tip",
  "interaction",
  "system",
  "playful",
  "ai-craft",
  "compare",
];

function parseArgs(argv) {
  const args = { slug: "", title: "", category: "tip" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--title" && argv[i + 1]) {
      args.title = argv[i + 1];
      i += 1;
    } else if (token === "--category" && argv[i + 1]) {
      args.category = argv[i + 1];
      i += 1;
    } else if (!token.startsWith("--") && !args.slug) {
      args.slug = token;
    }
  }
  return args;
}

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toTitle(slug) {
  return slug
    .split("-")
    .map((word, idx) =>
      idx === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word
    )
    .join(" ");
}

function toPascal(slug) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function getNextDayNumber() {
  if (!fs.existsSync(EXPERIMENTS_DIR)) return "001";
  const dirs = fs
    .readdirSync(EXPERIMENTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{3}-/.test(d.name))
    .map((d) => Number.parseInt(d.name.slice(0, 3), 10))
    .sort((a, b) => a - b);
  const next = dirs.length > 0 ? dirs[dirs.length - 1] + 1 : 1;
  return String(next).padStart(3, "0");
}

function regenerateRegistry() {
  const folders = fs
    .readdirSync(EXPERIMENTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d{3}-/.test(d.name))
    .map((d) => d.name)
    .sort((a, b) => b.localeCompare(a)); // newest day first

  const imports = [];
  const entries = [];

  for (const folder of folders) {
    const day = folder.slice(0, 3);
    const slug = folder.slice(4);
    const id = `Day${day}${toPascal(slug)}`;
    const hasThumbnail = fs.existsSync(
      path.join(EXPERIMENTS_DIR, folder, "thumbnail.tsx")
    );
    imports.push(`import ${id} from "./${folder}";`);
    if (hasThumbnail) {
      imports.push(`import ${id}Thumbnail from "./${folder}/thumbnail";`);
    }
    imports.push(`import { meta as ${id}Meta } from "./${folder}/meta";`);
    entries.push(
      hasThumbnail
        ? `  { meta: ${id}Meta, Component: ${id}, Thumbnail: ${id}Thumbnail },`
        : `  { meta: ${id}Meta, Component: ${id} },`
    );
  }

  const content = `// Auto-maintained by scripts/new-day.mjs
import type { ExperimentEntry } from "./types";
${imports.join("\n")}

export const experiments: ExperimentEntry[] = [
${entries.join("\n")}
];

export function getExperimentBySlug(slug: string): ExperimentEntry | undefined {
  return experiments.find((entry) => entry.meta.slug === slug);
}
`;

  fs.writeFileSync(REGISTRY_FILE, content, "utf8");
}

const rawArgs = parseArgs(process.argv.slice(2));
const slug = toSlug(rawArgs.slug);

if (!slug) {
  console.error(
    'Usage: pnpm new-day <slug> --title "Experiment title" --category tip'
  );
  console.error(`Categories: ${VALID_CATEGORIES.join(", ")}`);
  process.exit(1);
}

const category = VALID_CATEGORIES.includes(rawArgs.category)
  ? rawArgs.category
  : "tip";
const day = getNextDayNumber();
const title = rawArgs.title || toTitle(slug);
const today = new Date().toISOString().slice(0, 10);
const folderName = `${day}-${slug}`;
const targetDir = path.join(EXPERIMENTS_DIR, folderName);

if (fs.existsSync(targetDir)) {
  console.error(`Directory already exists: ${folderName}`);
  process.exit(1);
}

fs.mkdirSync(targetDir, { recursive: true });

const skillDir = path.join(SKILLS_DIR, slug);
fs.mkdirSync(skillDir, { recursive: true });
const installCmd = `npx skills add ${GITHUB_REPO} --skill ${slug}`;

const componentName = `${toPascal(slug)}Experiment`;

fs.writeFileSync(
  path.join(targetDir, "meta.ts"),
  `import type { ExperimentMeta } from "../types";

export const meta: ExperimentMeta = {
  day: "${day}",
  slug: "${slug}",
  title: "${title}",
  summary: "One crisp sentence (max 12 words) describing this craft rule.",
  category: "${category}",
  date: "${today}",
  defaultBackdrop: "light",
  snippet: {
    label: "Core CSS / code",
    language: "css",
    code: \`/* Replace with the exact one-liner or pattern from this experiment */\`,
  },
};
`,
  "utf8"
);

fs.writeFileSync(
  path.join(targetDir, "index.tsx"),
  `"use client";

import { useState } from "react";
import { useStudioTimeScale } from "@/components/studio-context";

export default function ${componentName}() {
  const { timeScale } = useStudioTimeScale();
  const [active, setActive] = useState(false);

  return (
    /* Concentric card: 24px outer = 16px padding + 8px inner radius */
    <div className="w-full max-w-[420px] rounded-[24px] border border-transparent bg-[var(--color-bg-surface)] p-4 shadow-[var(--shadow-stage-card)]">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.875rem] font-medium leading-[1.3] text-[var(--color-text-primary)]">
            ${title}
          </p>
          <p className="mt-0.5 text-[0.75rem] leading-[1.4] text-[var(--color-text-muted)]">
            Day ${day} · Interactive study
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActive((v) => !v)}
          className="craft-btn-primary hit-expand h-8 shrink-0 rounded-[8px] px-3 text-[0.75rem] font-medium leading-none tracking-[-0.01em] whitespace-nowrap"
        >
          {active ? "Reset state" : "Run study"}
        </button>
      </div>

      <div
        className="mt-4 flex min-h-36 items-center justify-center rounded-[8px] bg-[var(--color-bg-subtle)] text-[0.8125rem] text-[var(--color-text-muted)]"
        style={{
          transitionProperty: "background-color",
          transitionDuration: \`\${200 * timeScale}ms\`,
          transitionTimingFunction: "var(--ease-out)",
        }}
      >
        {active ? "Crafted state active" : "Build your interaction here"}
      </div>
    </div>
  );
}
`,
  "utf8"
);

fs.writeFileSync(
  path.join(skillDir, "SKILL.md"),
  `---
name: ${slug}
description: Apply the ${title.toLowerCase()} pattern consistently when building UI components.
---

# ${title}

State the core rule in one direct sentence.

## Rule

\`\`\`css
/* Add exact CSS / token / motion rule here */
\`\`\`

## Checklist

- [ ] Verify the rule renders cleanly across light and dark surfaces.
- [ ] Verify keyboard focus and reduced-motion behavior.
`,
  "utf8"
);

fs.writeFileSync(
  path.join(targetDir, "post.md"),
  `# Day ${day} — ${title}

- **Slug:** \`${slug}\`
- **Lab URL:** \`http://localhost:3000/lab/${slug}\`
- **Skill:** \`skills/${slug}/SKILL.md\`
- **Install:** \`${installCmd}\`
- **Clip:** 16:9 · 6–9s · 60fps · visible cursor

---

## Recording & Craft Gate Checklist

- [ ] Press \`M\` to inspect animation at \`0.25×\` slow-mo (check easing, flicker, alignment)
- [ ] Subtraction check: cut any unnecessary border, label, or extra motion
- [ ] Pick backdrop (\`B\`), press \`C\` for Capture mode, \`R\` to reset take
- [ ] Hold 0.7s resting frame -> perform 1–2 deliberate actions -> settle 1.2s

---

## X Caption Draft

day ${day} / ${slug}

<1-line hook stating the UI rule>

\`<exact CSS or code property>\`

Install this skill for your agent:
\`${installCmd}\`

## Reply (Live Lab)

Interactive lab + code: <your-vercel-url>/lab/${slug}
`,
  "utf8"
);

regenerateRegistry();

console.log(`Created Day ${day}: src/experiments/${folderName}`);
console.log(`Created Agent Skill: skills/${slug}/SKILL.md`);
console.log(`Install command: ${installCmd}`);
console.log(`Lab studio: http://localhost:3000/lab/${slug}`);

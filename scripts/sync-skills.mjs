#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.cwd();
const SKILLS_DIR = path.join(ROOT, "skills");
const SKILLS_REPO = "marioprasetyo/skills";
const SKILLS_REMOTE = `https://github.com/${SKILLS_REPO}.git`;
const LAB_REPO = "marioprasetyo/design-engineering";

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return { name: "", description: "" };
  const body = match[1];
  const name = (body.match(/^name:\s*(.+)$/m)?.[1] ?? "").trim();
  const description = (body.match(/^description:\s*(.+)$/m)?.[1] ?? "").trim();
  return { name, description };
}

function collectSkills() {
  if (!fs.existsSync(SKILLS_DIR)) return [];
  return fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const slug = d.name;
      const skillFile = path.join(SKILLS_DIR, slug, "SKILL.md");
      if (!fs.existsSync(skillFile)) return null;
      const content = fs.readFileSync(skillFile, "utf8");
      const meta = parseFrontmatter(content);
      return {
        slug,
        name: meta.name || slug,
        description: meta.description || "Design engineering craft rule.",
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

function buildReadme(skills) {
  const rows = skills
    .map(
      (s) =>
        `| \`${s.slug}\` | ${s.description} | \`npx skills add ${SKILLS_REPO} --skill ${s.slug}\` |`
    )
    .join("\n");

  return `# Design Engineering Skills — @MarioPrstyo

Installable agent skills extracted from daily design engineering studies.

## Install a skill

\`\`\`bash
npx skills add ${SKILLS_REPO} --skill <slug>
\`\`\`

## Available skills

| Skill | What it teaches | Install |
| :--- | :--- | :--- |
${rows}

## Interactive Lab

Every skill has an interactive 16:9 playground in [${LAB_REPO}](https://github.com/${LAB_REPO}).

## License

MIT
`;
}

function buildLicense() {
  const year = new Date().getFullYear();
  return `MIT License

Copyright (c) ${year} Mario Prasetyo

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;
}

function runGit(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

const skills = collectSkills();
if (skills.length === 0) {
  console.error("No skills found in skills/");
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mario-skills-sync-"));

try {
  // Clone existing repo if it has commits, else initialize fresh
  let cloned = false;
  try {
    runGit(["clone", SKILLS_REMOTE, tmpDir], ROOT);
    cloned = true;
  } catch {
    runGit(["init", "-b", "main"], tmpDir);
    runGit(["remote", "add", "origin", SKILLS_REMOTE], tmpDir);
  }

  // Ensure branch is main
  if (cloned) {
    try {
      runGit(["checkout", "main"], tmpDir);
    } catch {
      runGit(["checkout", "-b", "main"], tmpDir);
    }
  }

  // Sync skills/ directory cleanly
  const destSkills = path.join(tmpDir, "skills");
  fs.rmSync(destSkills, { recursive: true, force: true });
  fs.cpSync(SKILLS_DIR, destSkills, { recursive: true });

  fs.writeFileSync(path.join(tmpDir, "README.md"), buildReadme(skills), "utf8");
  fs.writeFileSync(path.join(tmpDir, "LICENSE"), buildLicense(), "utf8");

  runGit(["add", "-A"], tmpDir);
  const status = runGit(["status", "--porcelain"], tmpDir);

  if (!status) {
    console.log(`${SKILLS_REPO} is already up to date (${skills.length} skill(s)).`);
  } else {
    runGit(
      ["commit", "-m", `chore: sync ${skills.length} design engineering skill(s)`],
      tmpDir
    );
    runGit(["push", "-u", "origin", "main"], tmpDir);
    console.log(`Synced ${skills.length} skill(s) to https://github.com/${SKILLS_REPO}`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

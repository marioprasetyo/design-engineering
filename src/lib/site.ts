export const SITE = {
  author: "Mario Prasetyo",
  xHandle: "@MarioPrstyo",
  xUrl: "https://x.com/MarioPrstyo",
  githubRepo: "marioprasetyo/design-engineering",
  skillsRepo: "marioprasetyo/skills",
} as const;

export function getSkillInstallCommand(slug: string) {
  return `npx skills add ${SITE.skillsRepo} --skill ${slug}`;
}

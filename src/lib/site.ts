export const SITE = {
  author: "Mario Prasetyo",
  xHandle: "@MarioPrstyo",
  xUrl: "https://x.com/MarioPrstyo",
  /** Update this single slug once you push to GitHub */
  githubRepo: "marioprasetyo/design-engineering",
} as const;

export function getSkillInstallCommand(slug: string) {
  return `npx skills add ${SITE.githubRepo} --skill ${slug}`;
}

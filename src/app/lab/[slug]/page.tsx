import fs from "node:fs";
import path from "node:path";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { experiments, getExperimentBySlug } from "@/experiments/registry";
import { RecordingStage } from "@/components/recording-stage";

interface LabPageProps {
  params: Promise<{ slug: string }>;
}

function readSkillMarkdown(slug: string): string | null {
  const skillPath = path.join(process.cwd(), "skills", slug, "SKILL.md");
  try {
    return fs.readFileSync(skillPath, "utf8");
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return experiments.map((entry) => ({ slug: entry.meta.slug }));
}

export async function generateMetadata({
  params,
}: LabPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getExperimentBySlug(slug);
  if (!entry) return {};
  return {
    title: `${entry.meta.day} · ${entry.meta.title} — Mario Prasetyo`,
    description: entry.meta.summary,
  };
}

export default async function LabPage({ params }: LabPageProps) {
  const { slug } = await params;
  const entry = getExperimentBySlug(slug);

  if (!entry) {
    notFound();
  }

  const skillMarkdown = readSkillMarkdown(slug);

  return <RecordingStage meta={entry.meta} skillMarkdown={skillMarkdown} />;
}

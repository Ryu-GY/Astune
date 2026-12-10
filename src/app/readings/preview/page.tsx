import type { Metadata } from "next";
import { ReadingExperience } from "@/components/reading/ReadingExperience";

export const metadata: Metadata = { title: "별 찾기 — Astune" };

export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ birthProfileId?: string }> }) {
  const { birthProfileId } = await searchParams;
  return <ReadingExperience birthProfileId={typeof birthProfileId === "string" ? birthProfileId : undefined} />;
}

import type { Metadata } from "next";
import { TonightView } from "@/components/tonight/TonightView";
import { starEntries } from "@/lib/stars/encyclopedia";

export const metadata: Metadata = {
  title: "오늘 밤 나의 별 보러 가기 — Astune",
  description: "나의 별이 오늘 밤 언제, 어느 쪽 하늘에, 얼마나 높이 뜨는지 알려 드려요.",
};

export default async function TonightPage({ searchParams }: { searchParams: Promise<{ star?: string }> }) {
  const star = Number((await searchParams).star);
  const stars = starEntries().map(({ hipId, name, constellationKo }) => ({ hipId, name, constellationKo }));
  return <TonightView stars={stars} initialStar={Number.isInteger(star) && star > 0 ? star : null} />;
}

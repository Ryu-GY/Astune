import type { Metadata } from "next";
import { DailyHoroscopeView } from "@/components/horoscope/DailyHoroscopeView";
import { horoscopeStars } from "@/lib/horoscope/daily";

export const metadata: Metadata = {
  title: "오늘의 운세 — Astune",
  description: "나의 별과 오늘을 다스리는 행성으로 읽는, 매일 새로운 오늘의 운세.",
};

export default async function HoroscopePage({ searchParams }: { searchParams: Promise<{ star?: string }> }) {
  const star = Number((await searchParams).star);
  return <DailyHoroscopeView stars={horoscopeStars()} initialStar={Number.isInteger(star) && star > 0 ? star : null} />;
}

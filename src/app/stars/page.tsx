import type { Metadata } from "next";
import { StarIndex } from "@/components/stars/StarIndex";
import { starEntries } from "@/lib/stars/encyclopedia";
import styles from "@/components/stars/Stars.module.css";

export const metadata: Metadata = {
  title: "별 도감 — Astune",
  description: "Astune가 읽는 247개의 별. 별마다 옛 점성가들이 붙인 행성의 성질과 성향·연애·일·재물 이야기를 만나 보세요.",
};

export default function StarsPage() {
  const stars = starEntries();
  return <div className={styles.page}>
    <header className={styles.heading}>
      <p className="eyebrow">THE BOOK OF STARS</p>
      <h1>별 도감</h1>
      <p>당신의 별이 될 수 있는 {stars.length}개의 별. 친구의 별, 좋아하는 별의 이야기도 둘러보세요.</p>
    </header>
    <StarIndex stars={stars} />
  </div>;
}

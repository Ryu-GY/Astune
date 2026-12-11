import type { Metadata } from "next";
import { StarIndex } from "@/components/stars/StarIndex";
import { starEntries } from "@/lib/stars/encyclopedia";
import styles from "@/components/stars/Stars.module.css";

export const metadata: Metadata = {
  title: "별 도감 — Astune",
  description: "Astune이 읽는 247개의 별. 옛 점성가들이 별마다 붙인 행성의 성질과 성향·연애·일·재물 이야기를 모았어요.",
};

export default function StarsPage() {
  const stars = starEntries();
  return <div className={styles.page}>
    <header className={styles.heading}>
      <h1>별 도감</h1>
      <p>Astune이 읽는 별 {stars.length}개를 모았어요. 내 별 말고 친구의 별이나 좋아하는 별도 찾아볼 수 있어요.</p>
    </header>
    <StarIndex stars={stars} />
  </div>;
}

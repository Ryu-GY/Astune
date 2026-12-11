import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shareCardFromCode } from "@/lib/share/share-card";
import styles from "./share.module.css";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = shareCardFromCode((await params).code);
  if (!card) return { title: "공유 카드를 찾을 수 없어요 — Astune" };
  const title = `나의 별은 ${card.starName} — Astune`;
  const description = `${card.constellationKo}의 ${card.starName}. ${card.scores.map(s => `${s.label} ${s.score}`).join(" · ")}. 태어난 순간 머리 위에 있던 나의 별을 찾아보세요.`;
  return { title, description, openGraph: { title, description, type: "website" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function SharePage({ params }: Props) {
  const card = shareCardFromCode((await params).code);
  if (!card) notFound();
  return <section className={styles.share}>
    <span className="eyebrow">{card.timeUnknown ? "낮 12시 기준 참고 별" : "태어난 순간 머리 위의 별"}</span>
    <h1>{card.starName}</h1>
    <p className={styles.constellation}>{card.constellationKo}</p>
    <div className="keyword-list">{card.keywords.map(keyword => <span key={keyword}>{keyword}</span>)}</div>
    <dl className={styles.scores}>
      {card.scores.map(score => <div key={score.dimension}><dt>{score.label}</dt><dd><strong>{score.score}</strong> <span>{score.grade}</span></dd></div>)}
    </dl>
    <p className="help">친구가 공유한 Astune 별 카드예요. 출생 정보는 담겨 있지 않아요.</p>
    <Link className="button" href="/readings/preview">나의 별 찾기</Link>
    <Link className="button secondary" href={`/stars/${card.hipId}`}>{card.starName} 이야기 읽기</Link>
  </section>;
}

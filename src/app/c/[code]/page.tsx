import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { constellationNames } from "@/lib/astronomy/constellations";
import { compatCardFromCode } from "@/lib/share/compat-card";
import styles from "../../s/[code]/share.module.css";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = compatCardFromCode((await params).code);
  if (!card) return { title: "공유 카드를 찾을 수 없어요 — Astune" };
  const title = `${card.stars[0].name} × ${card.stars[1].name}, ${card.label} 궁합 ${card.score}점 — Astune`;
  const description = `${card.stars[0].constellationKo}의 ${card.stars[0].name}과 ${card.stars[1].constellationKo}의 ${card.stars[1].name}. 두 사람의 별로 보는 궁합을 확인해 보세요.`;
  return { title, description, openGraph: { title, description, type: "website" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function CompatSharePage({ params }: Props) {
  const card = compatCardFromCode((await params).code);
  if (!card) notFound();
  return <section className={styles.share}>
    <span className="eyebrow">두 사람의 별 · {card.label} 궁합</span>
    <div className={styles.pairStars}>
      {card.stars.map(star => {
        const art = constellationNames(star.constellationCode)?.illustrationSrc;
        return <Link key={star.hipId} href={`/stars/${star.hipId}`} className={styles.pairStar}>
          {art ? <Image src={art} alt="" width={120} height={120} /> : null}
          <strong>{star.name}</strong>
          <span>{star.constellationKo}{star.planetsKo.length ? ` · ${star.planetsKo.join("·")}` : ""}</span>
        </Link>;
      })}
    </div>
    <p className={styles.bigScore}><strong>{card.score}</strong> / 100 <em>{card.grade}</em></p>
    <dl className={styles.scores}>
      {card.scores.map(score => <div key={score.relation}><dt>{score.label}</dt><dd><strong>{score.score}</strong> <span>{score.grade}</span></dd></div>)}
    </dl>
    <div className={styles.story}>{card.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    <p className="help">친구가 공유한 Astune 궁합 카드예요. 이름과 출생 정보는 담겨 있지 않아요.</p>
    <Link className="button" href="/compatibility">우리도 궁합 보기</Link>
    <Link className="button secondary" href="/readings/preview">나의 별 찾기</Link>
  </section>;
}

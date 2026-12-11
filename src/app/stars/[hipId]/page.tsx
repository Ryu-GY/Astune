import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { starEntries, starEntry } from "@/lib/stars/encyclopedia";
import styles from "@/components/stars/Stars.module.css";

type Props = { params: Promise<{ hipId: string }> };
const load = async (params: Props["params"]) => {
  const id = (await params).hipId;
  return /^\d{1,7}$/.test(id) ? starEntry(Number(id)) : null;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const star = await load(params);
  if (!star) return { title: "별을 찾을 수 없어요 — Astune" };
  const title = `${star.name} · ${star.constellationKo} — Astune 별 도감`;
  const description = `${star.constellationKo}의 ${star.name}. ${star.sections[0].paragraphs[0]}`.slice(0, 160);
  return { title, description, alternates: { canonical: `/stars/${star.hipId}` }, openGraph: { title, description, type: "article" } };
}

export default async function StarPage({ params }: Props) {
  const star = await load(params);
  if (!star) notFound();
  const all = starEntries();
  const index = all.findIndex(item => item.hipId === star.hipId);
  const prev = all[index - 1], next = all[index + 1];
  return <article className={styles.detail}>
    <Link className={styles.back} href="/stars">← 별 도감</Link>
    <header className={styles.hero}>
      {star.illustrationSrc ? <Image src={star.illustrationSrc} alt={`${star.constellationKo} 일러스트`} width={240} height={240} priority /> : null}
      <p className="eyebrow">{star.constellationEn.toUpperCase()}</p>
      <h1>{star.name}</h1>
      <dl className={styles.facts}>
        <div><dt>별자리</dt><dd>{star.constellationKo}</dd></div>
        <div><dt>밝기</dt><dd>{star.magnitude.toFixed(2)}등급</dd></div>
        <div><dt>성질</dt><dd>{star.planetsKo.length ? `${star.planetsKo.join("·")}의 별` : "옛 기록 없음"}</dd></div>
        <div><dt>번호</dt><dd>HIP {star.hipId}</dd></div>
      </dl>
      <div className="keyword-list">{star.keywords.map(keyword => <span key={keyword}>{keyword}</span>)}</div>
    </header>
    {star.sections.map(section => <section className={styles.section} key={section.type}>
      <h2>{section.title}</h2>
      {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
    </section>)}
    <div className={styles.actions}>
      <Link className="button" href={`/horoscope?star=${star.hipId}`}>{star.name}의 오늘 운세</Link>
      <Link className="button secondary" href={`/tonight?star=${star.hipId}`}>오늘 밤 이 별 보러 가기</Link>
      <Link className="button secondary" href="/readings/preview">나의 별 찾기</Link>
    </div>
    <nav className={styles.nav} aria-label="다른 별">
      {prev ? <Link href={`/stars/${prev.hipId}`}>← {prev.name}</Link> : <span />}
      {next ? <Link href={`/stars/${next.hipId}`}>{next.name} →</Link> : <span />}
    </nav>
  </article>;
}

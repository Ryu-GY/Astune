import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요 — Astune" };

export default function NotFound() {
  return <section className="not-found">
    <header className="collection-heading">
      <p className="eyebrow">404 · LOST IN THE SKY</p>
      <h1>찾으시는 페이지가 없어요</h1>
      <p>주소가 바뀌었거나 사라진 페이지예요. 아래에서 다시 시작해 보세요.</p>
    </header>
    <div className="not-found-actions">
      <Link href="/readings/preview" className="button">나의 별 찾기</Link>
      <Link href="/horoscope" className="button secondary">오늘의 운세</Link>
    </div>
  </section>;
}

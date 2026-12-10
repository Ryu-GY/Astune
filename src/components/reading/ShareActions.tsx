"use client";

import { useState } from "react";
import { encodeShareCode, SHARE_DIMENSIONS } from "@/lib/share/share-code";
import type { ReadingPreviewResponse } from "@/types/reading";

const FORMATS = [
  { id: "feed", label: "피드", ratio: "4:5", query: "card", width: 1080, height: 1350 },
  { id: "story", label: "스토리", ratio: "9:16", query: "card?format=story", width: 1080, height: 1920 },
  { id: "link", label: "링크 미리보기", ratio: "1.91:1", query: "opengraph-image", width: 1200, height: 630 },
] as const;
type FormatId = (typeof FORMATS)[number]["id"];

/** Preview and share the reading as a card. Cards and links hold only the star and scores, never birth data or the name. */
export function ShareActions({ data }: { data: ReadingPreviewResponse }) {
  const [status, setStatus] = useState("");
  const [formatId, setFormatId] = useState<FormatId>("feed");
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const scores = Object.fromEntries(SHARE_DIMENSIONS.map(d => [d, data.interpretation.scores.find(s => s.dimension === d)?.score ?? 0]));
  const code = encodeShareCode({ hipId: data.zenithStar.hipId, scores: scores as never, timeUnknown: Boolean(data.input.birthTimeUnknown) });
  const path = `/s/${code}`;
  const format = FORMATS.find(item => item.id === formatId)!;
  const src = `${path}/${format.query}`;

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    const title = `나의 별은 ${data.zenithStar.name}`;
    try {
      if (navigator.share) { await navigator.share({ title, text: `${title} — Astune`, url }); setStatus(""); return; }
      await navigator.clipboard.writeText(url);
      setStatus("공유 링크를 복사했어요.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("공유하지 못했어요. 카드 이미지를 저장해 공유해 주세요.");
    }
  }

  return <section className="share-actions" aria-label="별 카드 공유">
    <h3>나의 별 카드</h3>
    <div className="share-tabs" role="radiogroup" aria-label="카드 형식">
      {FORMATS.map(item => <button key={item.id} type="button" role="radio" aria-checked={item.id === formatId}
        className={item.id === formatId ? "is-active" : undefined} onClick={() => setFormatId(item.id)}>
        {item.label} <small>{item.ratio}</small>
      </button>)}
    </div>
    <figure className={`share-preview share-preview-${format.id}`}>
      {!loaded[src] ? <span className="share-preview-loading" role="status">카드를 그리는 중</span> : null}
      {/* Plain img: the card is already a sized PNG from our own route, so image optimization adds nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={src} src={src} width={format.width} height={format.height} alt={`${data.zenithStar.name} ${format.label} 카드 미리보기`}
        onLoad={() => setLoaded(previous => ({ ...previous, [src]: true }))} />
    </figure>
    <div className="share-downloads">
      {format.id === "link"
        ? <span className="help">카카오톡·SNS에 링크를 붙이면 이 이미지가 보여요.</span>
        : <a className="button secondary" href={src} download={`astune-${data.zenithStar.name}-${format.id}.png`}>{format.label}용 카드 저장</a>}
      <button type="button" className="button" onClick={share}>링크 공유하기</button>
    </div>
    <p className="help">인스타그램에는 카드 이미지를 저장해 올려 주세요. 카드와 링크에는 별 이름과 점수만 담기고, 이름·출생 정보는 들어가지 않아요.</p>
    {status ? <p className="help" role="status">{status}</p> : null}
  </section>;
}

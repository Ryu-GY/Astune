"use client";

import { useState } from "react";
import { encodeShareCode, SHARE_DIMENSIONS } from "@/lib/share/share-code";
import type { ReadingPreviewResponse } from "@/types/reading";

/** Share a reading as a card link. The link holds only the star and scores, never birth data or the name. */
export function ShareActions({ data }: { data: ReadingPreviewResponse }) {
  const [status, setStatus] = useState("");
  const scores = Object.fromEntries(SHARE_DIMENSIONS.map(d => [d, data.interpretation.scores.find(s => s.dimension === d)?.score ?? 0]));
  const code = encodeShareCode({ hipId: data.zenithStar.hipId, scores: scores as never, timeUnknown: Boolean(data.input.birthTimeUnknown) });
  const path = `/s/${code}`;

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

  return <div className="share-actions">
    <button type="button" className="button" onClick={share}>별 카드 공유하기</button>
    <a className="button secondary" href={`${path}/opengraph-image`} download={`astune-${data.zenithStar.name}.png`}>카드 이미지 저장</a>
    <p className="help">공유 카드에는 별 이름과 점수만 담기고, 이름·출생 정보는 들어가지 않아요.</p>
    {status ? <p className="help" role="status">{status}</p> : null}
  </div>;
}

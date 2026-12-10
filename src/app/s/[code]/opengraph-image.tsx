import { ImageResponse } from "next/og";
import { shareCardFromCode } from "@/lib/share/share-card";
import { loadCardFont } from "@/lib/share/og-font";

export const alt = "Astune 별 리딩 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#252a24";
const MUTED = "#77796e";
const GOLD = "#9d8657";
const PAPER = "#f7f5ee";

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const card = shareCardFromCode((await params).code);
  const starName = card?.starName ?? "Astune";
  const eyebrow = card ? (card.timeUnknown ? "낮 12시 기준 참고 별" : "태어난 순간 머리 위의 별") : "당신의 별을 만나다";
  const footer = "Astune · 태어난 순간의 하늘에서 나의 별 찾기";
  const text = [starName, eyebrow, footer, card?.constellationKo, ...(card?.keywords ?? []),
    ...(card?.scores.map(s => `${s.label}${s.score}${s.grade}`) ?? []), "0123456789/"].join("");
  const [regular, bold] = await Promise.all([loadCardFont(text, 500), loadCardFont(text, 700)]);
  const fonts = [
    ...(regular ? [{ name: "Noto Serif KR", data: regular, weight: 500 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Noto Serif KR", data: bold, weight: 700 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER,
      color: INK, fontFamily: "Noto Serif KR", padding: "56px 72px", border: `14px solid ${INK}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: MUTED }}>
        <span style={{ letterSpacing: 8, fontWeight: 700, color: INK }}>ASTUNE</span>
        <svg width="36" height="36" viewBox="0 0 24 24"><path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill={GOLD} /></svg>
      </div>
      <div style={{ display: "flex", flex: 1, marginTop: 28 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 560, paddingRight: 40 }}>
          <span style={{ fontSize: 28, color: GOLD }}>{eyebrow}</span>
          <span style={{ fontSize: starName.length > 12 ? 76 : 104, fontWeight: 700, lineHeight: 1.05, marginTop: 18 }}>{starName}</span>
          {card ? <span style={{ fontSize: 32, color: MUTED, marginTop: 18 }}>{card.constellationKo}</span> : null}
          <div style={{ display: "flex", flexWrap: "wrap", marginTop: 28 }}>
            {(card?.keywords ?? []).map(keyword => <span key={keyword} style={{ fontSize: 24, padding: "6px 18px", marginRight: 12,
              marginBottom: 12, border: `2px solid ${GOLD}`, borderRadius: 999, color: INK }}>{keyword}</span>)}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, paddingLeft: 40,
          borderLeft: `2px solid ${GOLD}` }}>
          {(card?.scores ?? []).map(score => <div key={score.dimension} style={{ display: "flex", flexDirection: "column", marginBottom: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 30 }}>
              <span>{score.label}</span>
              <span style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700, fontSize: 40 }}>{score.score}</span>
                <span style={{ color: GOLD, fontWeight: 700, marginLeft: 14, fontSize: 30 }}>{score.grade}</span>
              </span>
            </div>
            <div style={{ display: "flex", height: 10, background: "#e3e1d6", borderRadius: 5, marginTop: 8 }}>
              <div style={{ width: `${score.score}%`, background: "#344c3e", borderRadius: 5 }} />
            </div>
          </div>)}
        </div>
      </div>
      <span style={{ fontSize: 22, color: MUTED }}>{footer}</span>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}

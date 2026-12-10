import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { shareCardFromCode } from "@/lib/share/share-card";
import { loadCardFont } from "@/lib/share/og-font";

export const alt = "Astune 별 리딩 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#252a24";
const MUTED = "#77796e";
const GOLD = "#9d8657";
const GREEN = "#344c3e";
const PAPER = "#f7f5ee";

async function illustration(code: string | undefined) {
  if (!code || !/^[A-Za-z]{3}$/.test(code)) return null;
  try {
    const data = await readFile(path.join(process.cwd(), "data", "share-illustrations", `${code}.jpg`));
    return `data:image/jpeg;base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

function Sparkle({ size: s, top, left, opacity = 1 }: { size: number; top: number; left: number; opacity?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" style={{ position: "absolute", top, left, opacity }}>
    <path d="M12 0 L13.8 10.2 L24 12 L13.8 13.8 L12 24 L10.2 13.8 L0 12 L10.2 10.2 Z" fill={GOLD} />
  </svg>;
}

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const card = shareCardFromCode((await params).code);
  const art = await illustration(card?.constellationCode);
  const starName = card?.starName ?? "Astune";
  const eyebrow = card ? (card.timeUnknown ? "낮 12시 기준 참고 별" : "태어난 순간, 머리 위에 있던 나의 별") : "당신의 별을 만나다";
  const footer = "나의 별 찾기 · Astune";
  const text = [starName, eyebrow, footer, card?.constellationKo, ...(card?.keywords ?? []),
    ...(card?.scores.map(s => `${s.label}${s.score}${s.grade}`) ?? []), "0123456789"].join("");
  const [regular, bold] = await Promise.all([loadCardFont(text, 500), loadCardFont(text, 700)]);
  const fonts = [
    ...(regular ? [{ name: "Noto Serif KR", data: regular, weight: 500 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Noto Serif KR", data: bold, weight: 700 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER,
      color: INK, fontFamily: "Noto Serif KR" }}>
      {art ? <img src={art} width={630} height={630} style={{ position: "absolute", left: -10, top: 0 }} /> : null}
      {/* Fade the illustration into the paper so the text side reads cleanly. */}
      <div style={{ position: "absolute", left: 380, top: 0, width: 260, height: 630,
        background: `linear-gradient(to right, rgba(247,245,238,0), ${PAPER})` }} />
      <div style={{ position: "absolute", left: 22, top: 22, right: 22, bottom: 22, display: "flex",
        border: `1.5px solid ${GOLD}`, borderRadius: 18, opacity: 0.7 }} />
      <Sparkle size={22} top={70} left={1100} opacity={0.8} />
      <Sparkle size={14} top={118} left={1060} opacity={0.6} />
      <Sparkle size={16} top={520} left={612} opacity={0.6} />

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 600, top: 62, width: 540 }}>
        <span style={{ fontSize: 22, letterSpacing: 10, fontWeight: 700, color: GREEN }}>ASTUNE</span>
        <span style={{ fontSize: 24, color: GOLD, marginTop: 26 }}>{eyebrow}</span>
        <span style={{ fontSize: starName.length > 11 ? 64 : 86, fontWeight: 700, lineHeight: 1.05, marginTop: 8 }}>{starName}</span>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", marginTop: 12, rowGap: 8 }}>
          {card ? <span style={{ fontSize: 26, color: MUTED }}>{card.constellationKo}</span> : null}
          {(card?.keywords ?? []).map(keyword => <span key={keyword} style={{ fontSize: 19, padding: "4px 14px", marginLeft: 12,
            background: "#e8eadf", color: GREEN, borderRadius: 999 }}>{keyword}</span>)}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 30, width: 540 }}>
          {(card?.scores ?? []).map(score => <div key={score.dimension} style={{ display: "flex", flexDirection: "column",
            width: 258, marginRight: 12, marginBottom: 12, padding: "14px 20px", background: "#fcfbf7",
            border: "1px solid #d7d6ca", borderRadius: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 22, color: MUTED }}>{score.label}</span>
              <span style={{ display: "flex", alignItems: "center" }}>
                <span style={{ fontSize: 36, fontWeight: 700 }}>{score.score}</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: "#fff", background: score.grade === "S" || score.grade === "A" ? GOLD : GREEN,
                  borderRadius: 999, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", marginLeft: 10 }}>{score.grade}</span>
              </span>
            </div>
            <div style={{ display: "flex", height: 6, background: "#e3e1d6", borderRadius: 3, marginTop: 8 }}>
              <div style={{ width: `${score.score}%`, background: GREEN, borderRadius: 3 }} />
            </div>
          </div>)}
        </div>
        <span style={{ fontSize: 20, color: MUTED, marginTop: 6 }}>{footer}</span>
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}

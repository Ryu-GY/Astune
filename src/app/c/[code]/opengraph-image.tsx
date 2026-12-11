import { ImageResponse } from "next/og";
import { compatCardFromCode } from "@/lib/share/compat-card";
import { loadCardFont } from "@/lib/share/og-font";
import { Frame, GOLD, GREEN, INK, loadIllustration, MUTED, PAPER, Sparkle } from "@/lib/share/card-image";

export const alt = "Astune 별 궁합 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link preview for a shared compatibility: the two constellations face each other around the score. */
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const card = compatCardFromCode((await params).code);
  const [left, right] = await Promise.all([loadIllustration(card?.stars[0].constellationCode), loadIllustration(card?.stars[1].constellationCode)]);
  const title = card ? `${card.label} 궁합` : "별 궁합";
  const names = card ? card.stars.map(star => star.name) : ["Astune", ""];
  const scoreLine = card ? card.scores.map(s => `${s.label} ${s.score}`).join("  ·  ") : "";
  const text = ["ASTUNE", title, ...names, ...(card?.stars.map(s => s.constellationKo) ?? []), scoreLine, "두 사람의 별로 보는 궁합 · Astune", "0123456789/×"].join("");
  const [regular, bold] = await Promise.all([loadCardFont(text, 500), loadCardFont(text, 700)]);
  const fonts = [
    ...(regular ? [{ name: "Noto Serif KR", data: regular, weight: 500 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Noto Serif KR", data: bold, weight: 700 as const, style: "normal" as const }] : []),
  ];
  const fade = "rgba(247,245,238,0)";
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: INK, fontFamily: "Noto Serif KR" }}>
      {left ? <img src={left} width={430} height={430} style={{ position: "absolute", left: 10, top: 70 }} /> : null}
      {right ? <img src={right} width={430} height={430} style={{ position: "absolute", left: 760, top: 70 }} /> : null}
      <div style={{ position: "absolute", left: 300, top: 0, width: 160, height: 630, background: `linear-gradient(to right, ${fade}, ${PAPER})` }} />
      <div style={{ position: "absolute", left: 740, top: 0, width: 160, height: 630, background: `linear-gradient(to left, ${fade}, ${PAPER})` }} />
      <Frame inset={22} />
      <Sparkle size={22} top={70} left={588} opacity={0.8} />
      <div style={{ position: "absolute", left: 300, top: 110, width: 600, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontSize: 22, letterSpacing: 10, fontWeight: 700, color: GREEN }}>ASTUNE</span>
        <span style={{ fontSize: 30, color: GOLD, marginTop: 18 }}>{title}</span>
        <span style={{ fontSize: 150, fontWeight: 700, lineHeight: 1.05, marginTop: 6 }}>{card ? String(card.score) : ""}</span>
        <span style={{ fontSize: 22, color: MUTED, marginTop: 8 }}>{scoreLine}</span>
      </div>
      <div style={{ position: "absolute", left: 40, top: 500, width: 1120, display: "flex", justifyContent: "space-between" }}>
        {(card?.stars ?? []).map(star => <div key={star.hipId} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 420 }}>
          <span style={{ fontSize: star.name.length > 12 ? 36 : 46, fontWeight: 700 }}>{star.name}</span>
          <span style={{ fontSize: 22, color: MUTED }}>{star.constellationKo}</span>
        </div>)}
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}

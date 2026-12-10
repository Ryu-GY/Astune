import { ImageResponse } from "next/og";
import { shareCardFromCode } from "@/lib/share/share-card";
import { cardFonts, cardWords, Frame, GOLD, INK, Keywords, loadIllustration, MUTED, GREEN, PAPER, ScoreTile, Sparkle } from "@/lib/share/card-image";

export const alt = "Astune 별 리딩 카드";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Landscape card used for link previews (Open Graph). The portrait card for saving lives at ./card. */
export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const card = shareCardFromCode((await params).code);
  const art = await loadIllustration(card?.constellationCode);
  const { starName, eyebrow, footer } = cardWords(card);

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER,
      color: INK, fontFamily: "Noto Serif KR" }}>
      {art ? <img src={art} width={630} height={630} style={{ position: "absolute", left: -10, top: 0 }} /> : null}
      <div style={{ position: "absolute", left: 380, top: 0, width: 260, height: 630,
        background: `linear-gradient(to right, rgba(247,245,238,0), ${PAPER})` }} />
      <Frame inset={22} />
      <Sparkle size={22} top={70} left={1100} opacity={0.8} />
      <Sparkle size={14} top={118} left={1060} opacity={0.6} />
      <Sparkle size={16} top={520} left={612} opacity={0.6} />

      <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 600, top: 62, width: 540 }}>
        <span style={{ fontSize: 22, letterSpacing: 10, fontWeight: 700, color: GREEN }}>ASTUNE</span>
        <span style={{ fontSize: 24, color: GOLD, marginTop: 26 }}>{eyebrow}</span>
        <span style={{ fontSize: starName.length > 11 ? 64 : 86, fontWeight: 700, lineHeight: 1.05, marginTop: 8 }}>{starName}</span>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", marginTop: 12, rowGap: 8 }}>
          {card ? <span style={{ fontSize: 26, color: MUTED }}>{card.constellationKo}</span> : null}
          <Keywords card={card} fontSize={19} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", marginTop: 30, width: 528, rowGap: 12 }}>
          {(card?.scores ?? []).map(score => <ScoreTile key={score.dimension} score={score} width={258} />)}
        </div>
        <span style={{ fontSize: 20, color: MUTED, marginTop: 18 }}>{footer}</span>
      </div>
    </div>,
    { ...size, fonts: await cardFonts(card) },
  );
}

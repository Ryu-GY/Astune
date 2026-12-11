import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { loadCardFont } from "./og-font";
import type { ShareCard } from "./share-card";

export const INK = "#252a24";
export const MUTED = "#77796e";
export const GOLD = "#9d8657";
export const GREEN = "#344c3e";
export const PAPER = "#f7f5ee";

/** Constellation illustration as a data URI. Satori cannot read WebP, so these are JPEG copies. */
export async function loadIllustration(code: string | undefined) {
  if (!code || !/^[A-Za-z]{3}$/.test(code)) return null;
  try {
    const data = await readFile(path.join(process.cwd(), "data", "share-illustrations", `${code}.jpg`));
    return `data:image/jpeg;base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

export function cardWords(card: ShareCard | null) {
  return {
    starName: card?.starName ?? "Astune",
    eyebrow: card ? (card.timeUnknown ? "낮 12시 기준 참고 별" : "태어난 순간, 머리 위에 있던 나의 별") : "태어난 순간 머리 위에 있던 별",
    footer: "나의 별 찾기 · Astune",
  };
}

export async function cardFonts(card: ShareCard | null) {
  const words = cardWords(card);
  const text = [words.starName, words.eyebrow, words.footer, card?.constellationKo, ...(card?.keywords ?? []),
    ...(card?.scores.map(s => `${s.label}${s.score}${s.grade}`) ?? []), "0123456789"].join("");
  const [regular, bold] = await Promise.all([loadCardFont(text, 500), loadCardFont(text, 700)]);
  const fonts = [
    ...(regular ? [{ name: "Noto Serif KR", data: regular, weight: 500 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Noto Serif KR", data: bold, weight: 700 as const, style: "normal" as const }] : []),
  ];
  return fonts.length ? fonts : undefined;
}

export function Sparkle({ size, top, left, opacity = 1 }: { size: number; top: number; left: number; opacity?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", top, left, opacity }}>
    <path d="M12 0 L13.8 10.2 L24 12 L13.8 13.8 L12 24 L10.2 13.8 L0 12 L10.2 10.2 Z" fill={GOLD} />
  </svg>;
}

export function Frame({ inset }: { inset: number }) {
  return <div style={{ position: "absolute", left: inset, top: inset, right: inset, bottom: inset, display: "flex",
    border: `1.5px solid ${GOLD}`, borderRadius: 18, opacity: 0.7 }} />;
}

export function Keywords({ card, fontSize }: { card: ShareCard | null; fontSize: number }) {
  return <>{(card?.keywords ?? []).map(keyword => <span key={keyword} style={{ fontSize, padding: "4px 14px", marginLeft: 12,
    background: "#e8eadf", color: GREEN, borderRadius: 999 }}>{keyword}</span>)}</>;
}

export function ScoreTile({ score, width, scale = 1 }: { score: ShareCard["scores"][number]; width: number; scale?: number }) {
  const badge = 30 * scale;
  return <div style={{ display: "flex", flexDirection: "column", width, padding: `${14 * scale}px ${20 * scale}px`,
    background: "#fcfbf7", border: "1px solid #d7d6ca", borderRadius: 14 * scale }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontSize: 22 * scale, color: MUTED }}>{score.label}</span>
      <span style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 36 * scale, fontWeight: 700 }}>{score.score}</span>
        <span style={{ fontSize: 20 * scale, fontWeight: 700, color: "#fff", background: score.grade === "S" || score.grade === "A" ? GOLD : GREEN,
          borderRadius: 999, width: badge, height: badge, display: "flex", alignItems: "center", justifyContent: "center",
          marginLeft: 10 * scale }}>{score.grade}</span>
      </span>
    </div>
    <div style={{ display: "flex", height: 6 * scale, background: "#e3e1d6", borderRadius: 3 * scale, marginTop: 8 * scale }}>
      <div style={{ width: `${score.score}%`, background: GREEN, borderRadius: 3 * scale }} />
    </div>
  </div>;
}

type TallLayout = {
  height: number;
  headerTop: number;
  artSize: number;
  artTop: number;
  nameTop: number;
  sparkles: { size: number; top: number; left: number; opacity: number }[];
};

/**
 * Tall cards for Instagram. "feed" is 4:5 (1080x1350), the tallest feed post; "story" is 9:16 (1080x1920) and keeps
 * every word inside the story safe zone (roughly the middle 1420px), away from the app's own top and bottom bars.
 */
export const TALL_LAYOUTS = {
  feed: { height: 1350, headerTop: 78, artSize: 660, artTop: 190, nameTop: 790, sparkles: [
    { size: 26, top: 96, left: 950, opacity: 0.8 }, { size: 16, top: 150, left: 905, opacity: 0.6 },
    { size: 18, top: 560, left: 120, opacity: 0.6 }, { size: 14, top: 420, left: 940, opacity: 0.5 }] },
  story: { height: 1920, headerTop: 260, artSize: 820, artTop: 380, nameTop: 1110, sparkles: [
    { size: 30, top: 150, left: 930, opacity: 0.8 }, { size: 18, top: 215, left: 880, opacity: 0.6 },
    { size: 22, top: 760, left: 70, opacity: 0.6 }, { size: 16, top: 560, left: 985, opacity: 0.5 },
    { size: 20, top: 1760, left: 150, opacity: 0.6 }, { size: 26, top: 1720, left: 900, opacity: 0.7 }] },
} satisfies Record<string, TallLayout>;
export type TallFormat = keyof typeof TALL_LAYOUTS;

export async function renderTallCard(card: ShareCard | null, format: TallFormat) {
  const layout: TallLayout = TALL_LAYOUTS[format];
  const art = await loadIllustration(card?.constellationCode);
  const { starName, eyebrow, footer } = cardWords(card);
  const { artSize, artTop } = layout;
  const artLeft = (1080 - artSize) / 2;
  const clear = "rgba(247,245,238,0)";
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER,
      color: INK, fontFamily: "Noto Serif KR" }}>
      {art ? <img src={art} width={artSize} height={artSize} style={{ position: "absolute", left: artLeft, top: artTop }} /> : null}
      {/* Soften every edge of the square illustration into the paper. */}
      <div style={{ position: "absolute", left: artLeft - 10, top: artTop - 10, width: 130, height: artSize + 20, background: `linear-gradient(to right, ${PAPER}, ${clear})` }} />
      <div style={{ position: "absolute", left: artLeft + artSize - 120, top: artTop - 10, width: 130, height: artSize + 20, background: `linear-gradient(to left, ${PAPER}, ${clear})` }} />
      <div style={{ position: "absolute", left: artLeft - 10, top: artTop - 10, width: artSize + 20, height: 110, background: `linear-gradient(to bottom, ${PAPER}, ${clear})` }} />
      <div style={{ position: "absolute", left: 0, top: artTop + artSize - 210, width: 1080, height: 230,
        background: `linear-gradient(to bottom, ${clear}, ${PAPER} 85%)` }} />
      <Frame inset={30} />
      {layout.sparkles.map((sparkle, index) => <Sparkle key={index} {...sparkle} />)}

      <div style={{ position: "absolute", left: 0, top: layout.headerTop, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontSize: 26, letterSpacing: 12, fontWeight: 700, color: GREEN }}>ASTUNE</span>
        <span style={{ fontSize: 28, color: GOLD, marginTop: 16 }}>{eyebrow}</span>
      </div>

      <div style={{ position: "absolute", left: 90, top: layout.nameTop, width: 900, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontSize: starName.length > 11 ? 84 : 112, fontWeight: 700, lineHeight: 1 }}>{starName}</span>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", marginTop: 20, rowGap: 8 }}>
          {card ? <span style={{ fontSize: 30, color: MUTED }}>{card.constellationKo}</span> : null}
          <Keywords card={card} fontSize={22} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", width: 900, marginTop: 34, rowGap: 16 }}>
          {(card?.scores ?? []).map(score => <ScoreTile key={score.dimension} score={score} width={442} scale={1.15} />)}
        </div>
        <span style={{ fontSize: 24, color: MUTED, marginTop: 26 }}>{footer}</span>
      </div>
    </div>,
    { width: 1080, height: layout.height, fonts: await cardFonts(card) },
  );
}

import { getBrightStarCatalog } from "@/lib/astronomy/star-catalog";
import { constellationNames } from "@/lib/astronomy/constellations";
import { STAR_READINGS } from "@/lib/readings/fixtures/star-readings";
import { STAR_NATURES } from "@/lib/readings/star-natures";
import { PLANET_KO } from "@/lib/compatibility/texts";
import { KOREAN_STAR_NAMES } from "./korean-names";

export type StarEntry = {
  hipId: number; name: string; magnitude: number;
  constellationCode: string; constellationKo: string; constellationEn: string; illustrationSrc: string | null;
  planetsKo: string[]; keywords: string[];
  /** Korean spellings for search; empty for most stars. */
  namesKo: string[];
};
export type StarSection = { type: "overview" | "personality" | "love" | "career" | "money"; title: string; paragraphs: string[] };

const SECTION_TITLES: Record<StarSection["type"], string> = { overview: "이 별의 이야기", personality: "성향", love: "연애", career: "일", money: "재물" };

/** Every star a reading can pick, with the portrait the reading uses. Brightest first. */
export function starEntries(): StarEntry[] {
  return getBrightStarCatalog().map(star => {
    const names = constellationNames(star.constellationCode);
    return {
      hipId: star.hipId, name: star.name, magnitude: star.magnitude,
      constellationCode: star.constellationCode, constellationKo: names?.nameKo ?? star.constellationCode,
      constellationEn: names?.nameEn ?? "", illustrationSrc: names?.illustrationSrc ?? null,
      planetsKo: (STAR_NATURES[star.hipId]?.planets ?? []).map(planet => PLANET_KO[planet]),
      keywords: STAR_READINGS.find(item => item.hipId === star.hipId)?.keywords ?? [],
      namesKo: KOREAN_STAR_NAMES[star.name] ?? [],
    };
  }).sort((a, b) => a.magnitude - b.magnitude);
}

export function starEntry(hipId: number) {
  const entry = starEntries().find(star => star.hipId === hipId);
  const reading = STAR_READINGS.find(item => item.hipId === hipId);
  if (!entry || !reading) return null;
  const sections = (Object.keys(SECTION_TITLES) as StarSection["type"][]).map(type => ({
    type, title: SECTION_TITLES[type],
    paragraphs: reading.templates[type].replaceAll("{starName}", entry.name).replace(/\r\n?/g, "\n")
      .split(/\n\s*\n/).map(paragraph => paragraph.replace(/\s+/g, " ").trim()).filter(Boolean),
  }));
  return { ...entry, sections };
}

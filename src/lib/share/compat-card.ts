import { getBrightStarCatalog } from "@/lib/astronomy/star-catalog";
import { constellationNames } from "@/lib/astronomy/constellations";
import { analysePair, RELATIONS, RELATION_LABELS, type Relation } from "@/lib/compatibility/rules";
import { compatibilityText, PLANET_KO } from "@/lib/compatibility/texts";

/**
 * A compatibility share link carries only the two stars and the relation shown (see compat-card-code).
 * Scores and text follow from the stars alone, so no name or birth data ever leaves the browser.
 */
export { encodeCompatCode } from "./compat-card-code";

export type CompatCardStar = { hipId: number; name: string; constellationKo: string; constellationCode: string; planetsKo: string[] };
export type CompatCard = {
  code: string; relation: Relation; label: string; score: number; grade: string; paragraphs: string[];
  stars: [CompatCardStar, CompatCardStar];
  scores: { relation: Relation; label: string; score: number; grade: string }[];
};

export function compatCardFromCode(code: string): CompatCard | null {
  const match = /^(\d{1,7})-(\d{1,7})-([a-z]+)$/.exec(code);
  if (!match || !(RELATIONS as readonly string[]).includes(match[3])) return null;
  const relation = match[3] as Relation;
  const catalog = getBrightStarCatalog();
  const found = [Number(match[1]), Number(match[2])].map(id => catalog.find(star => star.hipId === id));
  if (!found[0] || !found[1]) return null;
  const pair = analysePair({ hipId: found[0].hipId }, { hipId: found[1].hipId });
  const stars = found.map((star, index): CompatCardStar => ({
    hipId: star!.hipId, name: star!.name, constellationCode: star!.constellationCode,
    constellationKo: constellationNames(star!.constellationCode)?.nameKo ?? star!.constellationName,
    planetsKo: pair.planets[index].map(planet => PLANET_KO[planet]),
  })) as [CompatCardStar, CompatCardStar];
  const paragraphs = compatibilityText(relation, pair,
    { label: "한 사람", starName: stars[0].name }, { label: "다른 사람", starName: stars[1].name });
  return {
    code, relation, label: RELATION_LABELS[relation], ...pair.scores[relation], paragraphs, stars,
    scores: RELATIONS.map(item => ({ relation: item, label: RELATION_LABELS[item], ...pair.scores[item] })),
  };
}

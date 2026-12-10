import { KEYWORD_DIMENSIONS, KEYWORD_EFFECTS, SCORE_DIMENSIONS } from "./defaults";
import { PLANET_LEANS, SECONDARY_PLANET_WEIGHT, STAR_NATURES } from "./star-natures";
import type { AstroResult, InterpretationRule, ReadingScore, ScoreDimension } from "./types";

/*
 * Scores follow traditional fixed-star astrology:
 * 1. Nature: the star's Ptolemaic planets decide which areas it favours or strains (see star-natures.ts).
 * 2. Strength: a brighter star acts more strongly, and a star near the top of the sky (culminating) is at full power.
 * 3. Culmination: the top of the sky is the traditional place of career and reputation, so it adds to 일.
 * The result is centred on 50 so a star can lower an area as well as raise it.
 */
const CENTER = 52;
const NATURE_SCALE = 3.4;
const CULMINATION_CAREER = 8;
const HEIGHT_ALL = 6;
/** Stars without a traditional nature lean by their keywords instead, scaled like one planet. */
const KEYWORD_LEAN = 5;
const MAX_KEYWORD_LEAN = 10;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

/** 0–1: how close to the top of the sky. Chosen stars sit between roughly 40° and 90°. */
function height(astro: AstroResult): number {
  return normalize(astro.metrics.altitudeDeg, 40, 90);
}

/** 0.6–1.0: first-magnitude stars at the top of the sky act at full strength. */
function strength(astro: AstroResult): number {
  const brightness = 1 - normalize(astro.selectedStar.magnitude, -1.5, 2.5);
  return 0.6 + brightness * 0.25 + height(astro) * 0.15;
}

function natureLean(starId: number, dimension: ScoreDimension): number | null {
  const nature = STAR_NATURES[starId];
  if (!nature) return null;
  const [main, lesser] = nature.planets;
  return PLANET_LEANS[main][dimension] + (lesser ? PLANET_LEANS[lesser][dimension] * SECONDARY_PLANET_WEIGHT : 0);
}

function keywordLean(keywords: string[], dimension: ScoreDimension): number {
  const total = keywords.reduce((sum, keyword) => {
    const key = keyword.trim();
    const effects = KEYWORD_EFFECTS[key.toLowerCase()] ?? KEYWORD_EFFECTS[key];
    return sum + (effects?.[dimension] ?? 0) + (KEYWORD_DIMENSIONS[key] === dimension ? KEYWORD_LEAN : 0);
  }, 0);
  return Math.min(total, MAX_KEYWORD_LEAN);
}

export function toGrade(score: number): string {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function calculateScores(astro: AstroResult, rules: InterpretationRule[]): ReadingScore[] {
  const keywords = [...new Set(rules.flatMap((rule) => rule.keywords ?? []).filter(Boolean))];
  const power = strength(astro);
  const top = height(astro);

  return SCORE_DIMENSIONS.map((dimension) => {
    const lean = natureLean(astro.selectedStar.id, dimension) ?? keywordLean(keywords, dimension);
    const raw = CENTER + lean * NATURE_SCALE * power + top * HEIGHT_ALL
      + (dimension === "career" ? top * CULMINATION_CAREER : 0) - HEIGHT_ALL / 2;
    const score = Math.round(clamp(raw, 20, 99));
    return { dimension, score, grade: toGrade(score) };
  });
}

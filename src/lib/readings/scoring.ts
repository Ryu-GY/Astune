import { KEYWORD_DIMENSIONS, KEYWORD_EFFECTS, SCORE_DIMENSIONS } from "./defaults";
import type { AstroResult, InterpretationRule, ReadingScore, ScoreDimension } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalize(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

/** Each dimension favours one direction of the sky: north 성향, east 연애, south 일, west 재물. */
const DIMENSION_AZIMUTH: Record<ScoreDimension, number> = { personality: 0, love: 90, career: 180, money: 270 };
const BASE = 56;
const KEYWORD_LEAN = 6;
const MAX_KEYWORD_BONUS = 14;

/** Shared by all four dimensions: how high (0–16) and how bright (0–10) the star was. */
function getSkyScore(astro: AstroResult): number {
  // Chosen stars sit between roughly 40° and 90°, so spread that band instead of 0–90°.
  const height = normalize(astro.metrics.altitudeDeg, 40, 90);
  const brightness = 1 - normalize(astro.selectedStar.magnitude, -1.5, 2.5);
  return height * 16 + brightness * 10;
}

/** -7 to +7 depending on how close the star's direction is to the dimension's direction. */
function getDirectionScore(astro: AstroResult, dimension: ScoreDimension): number {
  const delta = (astro.metrics.azimuthDeg - DIMENSION_AZIMUTH[dimension]) * Math.PI / 180;
  return Math.cos(delta) * 7;
}

function normalizeKeyword(keyword: string): string {
  return keyword.trim().toLowerCase();
}

/** The star's own character: keywords that lean toward a dimension raise it, capped so no star maxes out by keywords alone. */
function getKeywordAdjustment(keywords: string[], dimension: ScoreDimension): number {
  const total = keywords.reduce((sum, keyword) => {
    const key = normalizeKeyword(keyword);
    const effects = KEYWORD_EFFECTS[key] ?? KEYWORD_EFFECTS[keyword.trim()];
    const lean = KEYWORD_DIMENSIONS[keyword.trim()] === dimension ? KEYWORD_LEAN : 0;
    return sum + (effects?.[dimension] ?? 0) + lean;
  }, 0);
  return Math.min(total, MAX_KEYWORD_BONUS);
}

function toGrade(score: number): string {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function calculateScores(astro: AstroResult, rules: InterpretationRule[]): ReadingScore[] {
  const skyScore = getSkyScore(astro);
  const keywords = [...new Set(rules.flatMap((rule) => rule.keywords ?? []).filter(Boolean))];

  return SCORE_DIMENSIONS.map((dimension) => {
    const raw = BASE + skyScore + getDirectionScore(astro, dimension) + getKeywordAdjustment(keywords, dimension);
    const score = Math.round(clamp(raw, 35, 99));

    return {
      dimension,
      score,
      grade: toGrade(score),
    };
  });
}

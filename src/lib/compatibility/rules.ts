import { STAR_NATURES, SECONDARY_PLANET_WEIGHT, type Planet } from "@/lib/readings/star-natures";

/**
 * Compatibility follows the traditional friendships and enmities of the planets as tabled by William Lilly,
 * Christian Astrology (1647), restating the older Arabic and Latin authors. Among the five planets that give the
 * fixed stars their natures the table is symmetric: Mars is a friend only to Venus, Venus is an enemy only to
 * Saturn, and every other pair is friendly. Two stars of the same planet share a nature, which reads as kinship.
 */
export const RELATIONS = ["love", "friend", "family", "work"] as const;
export type Relation = (typeof RELATIONS)[number];
export const RELATION_LABELS: Record<Relation, string> = { love: "연애", friend: "친구", family: "가족", work: "동료" };

export type Bond = "friend" | "kin" | "enemy";
const ENEMIES = new Set(["mars:saturn", "jupiter:mars", "mars:mercury", "saturn:venus"]);

export function planetBond(a: Planet, b: Planet): Bond {
  if (a === b) return "kin";
  return ENEMIES.has([a, b].sort().join(":")) ? "enemy" : "friend";
}

const BOND_VALUE: Record<Bond, number> = { friend: 1, kin: 0.6, enemy: -1 };

/**
 * What each planet brings to each kind of relationship, on the same rough scale as the reading scores' leans.
 * Love: Venus rules affection and Mars desire but also strife; Saturn is cold and slow. Friendship: Mercury rules
 * talk and companionship, Jupiter good fellowship. Family: Saturn and Jupiter rule elders, duty and the household's
 * fortune. Work: Mercury rules trade and skill, Mars drive, Saturn endurance.
 */
const RELATION_LEANS: Record<Planet, Record<Relation, number>> = {
  jupiter: { love: 4, friend: 8, family: 9, work: 6 },
  venus:   { love: 10, friend: 7, family: 5, work: 2 },
  mercury: { love: 2, friend: 9, family: 2, work: 9 },
  mars:    { love: 3, friend: -1, family: -3, work: 6 },
  saturn:  { love: -3, friend: 0, family: 7, work: 5 },
};

export type Person = { hipId: number };
export type PairAnalysis = {
  planets: [Planet[], Planet[]];
  /** Weighted planetary harmony between the two stars, -1 (enemies) to 1 (friends). */
  harmony: number;
  level: "good" | "mixed" | "hard";
  /** Bond between the two main planets, which the text describes. */
  mainBond: Bond | null;
  scores: Record<Relation, { score: number; grade: string }>;
};

const CENTER = 63;
const HARMONY_SCALE = 22;
const LEAN_SCALE = 2.5;

function grade(score: number) {
  return score >= 90 ? "S" : score >= 80 ? "A" : score >= 70 ? "B" : score >= 60 ? "C" : "D";
}

function weighted(planets: Planet[]) {
  return planets.map((planet, index) => ({ planet, weight: index === 0 ? 1 : SECONDARY_PLANET_WEIGHT }));
}

export function analysePair(a: Person, b: Person): PairAnalysis {
  const pa = STAR_NATURES[a.hipId]?.planets ?? [];
  const pb = STAR_NATURES[b.hipId]?.planets ?? [];
  let total = 0, weights = 0;
  for (const x of weighted(pa)) for (const y of weighted(pb)) {
    total += x.weight * y.weight * BOND_VALUE[planetBond(x.planet, y.planet)];
    weights += x.weight * y.weight;
  }
  // Stars without a traditional nature (far southern sky) are read as neutral.
  const harmony = weights ? total / weights : 0;
  const lean = (planets: Planet[], relation: Relation) => {
    const parts = weighted(planets);
    return parts.length ? parts.reduce((sum, p) => sum + p.weight * RELATION_LEANS[p.planet][relation], 0)
      / parts.reduce((sum, p) => sum + p.weight, 0) : 4;
  };
  const scores = Object.fromEntries(RELATIONS.map(relation => {
    const raw = CENTER + harmony * HARMONY_SCALE + ((lean(pa, relation) + lean(pb, relation)) / 2 - 4) * LEAN_SCALE;
    const score = Math.round(Math.min(99, Math.max(20, raw)));
    return [relation, { score, grade: grade(score) }];
  })) as PairAnalysis["scores"];
  return {
    planets: [pa, pb], harmony,
    level: harmony >= 0.45 ? "good" : harmony >= -0.2 ? "mixed" : "hard",
    mainBond: pa[0] && pb[0] ? planetBond(pa[0], pb[0]) : null,
    scores,
  };
}

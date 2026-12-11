import { z, ZodError } from "zod";
import { requestRepresentativeStar } from "@/lib/astronomy/core-client";
import { constellationNames } from "@/lib/astronomy/constellations";
import { analysePair, RELATIONS, RELATION_LABELS, type Relation } from "@/lib/compatibility/rules";
import { compatibilityText, PLANET_KO } from "@/lib/compatibility/texts";
import { normalizePreviewInput } from "./preview-service";
import { traceStage } from "@/lib/utils/request-context";
import { toGrade } from "@/lib/readings/scoring";
import { AppError } from "@/lib/errors/app-error";
import { DomainError } from "@/lib/readings/errors";

/** Re-throw an input or calculation error with the index of the person it concerns, so the form can point at them. */
function forPerson(error: unknown, person: number): unknown {
  if (error instanceof ZodError) {
    const semantic = error.issues.find(issue => issue.code === "custom" && issue.params?.errorCode);
    const code = semantic?.code === "custom" ? String(semantic.params?.errorCode) : "VALIDATION_ERROR";
    return new AppError(error.message, { statusCode: 422, code, details: { fields: error.issues.map(issue => issue.path.join(".")), person } });
  }
  if (!(error instanceof AppError) && !(error instanceof DomainError)) return error;
  const details = error.details && typeof error.details === "object" ? error.details : {};
  const statusCode = error instanceof AppError ? error.statusCode : error.status;
  return new AppError(error.message, { statusCode, code: error.code, details: { ...details, person } });
}

export const MAX_PEOPLE = 6;

const requestSchema = z.object({
  relation: z.enum(RELATIONS).default("love"),
  people: z.array(z.unknown()).min(2).max(MAX_PEOPLE),
}).strict();

export type CompatibilityPerson = {
  label: string; timeUnknown: boolean;
  star: { hipId: number; name: string; constellationCode: string | null; constellationKo: string | null; planetsKo: string[] };
};
type RelationResult = { label: string; score: number; grade: string; paragraphs: string[] };
export type CompatibilityPair = { a: number; b: number; results: Record<Relation, RelationResult> };
export type CompatibilityResponse = {
  relation: Relation;
  people: CompatibilityPerson[];
  /** The first two people; for two people this is the whole answer. */
  results: Record<Relation, RelationResult>;
  /** Every pair, for a group of three or more (also present, with one entry, for two people). */
  pairs: CompatibilityPair[];
  /** Per relation, the group's average and its warmest and hardest pairs (indices into pairs). */
  group: Record<Relation, { average: number; grade: string; best: number; hardest: number }>;
};

/**
 * Find each person's zenith star (calculations in parallel) and read the pair through the traditional planetary
 * friendships. Nothing is stored; names are only used to label the text.
 */
export async function compareCompatibility(body: unknown, calculate = requestRepresentativeStar): Promise<CompatibilityResponse> {
  const request = requestSchema.parse(body);
  const inputs = await traceStage("validation", () => request.people.map((person, index) => {
    try { return normalizePreviewInput(person); } catch (error) { throw forPerson(error, index); }
  }));
  const stars = await Promise.all(inputs.map((input, index) => calculate(input).catch(error => { throw forPerson(error, index); })));
  const people = inputs.map((input, index): CompatibilityPerson => {
    const { astro } = stars[index];
    const code = astro.selectedConstellation.code;
    const pair = analysePair({ hipId: astro.selectedStar.id }, { hipId: astro.selectedStar.id });
    return {
      label: input.name || (index === 0 ? "나" : inputs.length === 2 ? "상대" : `${index + 1}번째 사람`),
      timeUnknown: Boolean(input.birthTimeUnknown),
      star: { hipId: astro.selectedStar.id, name: astro.selectedStar.displayName, constellationCode: code,
        constellationKo: constellationNames(code)?.nameKo ?? astro.selectedConstellation.nameKo ?? null,
        planetsKo: pair.planets[0].map(planet => PLANET_KO[planet]) },
    };
  });
  // Two people with the same name would make the text ambiguous.
  const seen = new Map<string, number>();
  for (const person of people) {
    const count = (seen.get(person.label) ?? 0) + 1;
    seen.set(person.label, count);
    if (count > 1) person.label += ` (${count})`;
  }
  const label = (p: CompatibilityPerson) => ({ label: p.label, starName: p.star.name });
  const pairs: CompatibilityPair[] = [];
  for (let a = 0; a < people.length; a++) for (let b = a + 1; b < people.length; b++) {
    const pair = analysePair({ hipId: people[a].star.hipId }, { hipId: people[b].star.hipId });
    pairs.push({ a, b, results: Object.fromEntries(RELATIONS.map(relation => [relation, {
      label: RELATION_LABELS[relation], ...pair.scores[relation],
      paragraphs: compatibilityText(relation, pair, label(people[a]), label(people[b])),
    }])) as Record<Relation, RelationResult> });
  }
  const group = Object.fromEntries(RELATIONS.map(relation => {
    const scores = pairs.map(pair => pair.results[relation].score);
    const average = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
    return [relation, { average, grade: toGrade(average),
      best: scores.indexOf(Math.max(...scores)), hardest: scores.indexOf(Math.min(...scores)) }];
  })) as CompatibilityResponse["group"];
  return { relation: request.relation, people, results: pairs[0].results, pairs, group };
}

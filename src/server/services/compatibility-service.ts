import { z } from "zod";
import { requestRepresentativeStar } from "@/lib/astronomy/core-client";
import { constellationNames } from "@/lib/astronomy/constellations";
import { analysePair, RELATIONS, RELATION_LABELS, type Relation } from "@/lib/compatibility/rules";
import { compatibilityText, PLANET_KO } from "@/lib/compatibility/texts";
import { normalizePreviewInput } from "./preview-service";
import { traceStage } from "@/lib/utils/request-context";

const requestSchema = z.object({
  relation: z.enum(RELATIONS).default("love"),
  people: z.tuple([z.unknown(), z.unknown()]),
}).strict();

export type CompatibilityPerson = {
  label: string; timeUnknown: boolean;
  star: { hipId: number; name: string; constellationCode: string | null; constellationKo: string | null; planetsKo: string[] };
};
export type CompatibilityResponse = {
  relation: Relation;
  people: [CompatibilityPerson, CompatibilityPerson];
  results: Record<Relation, { label: string; score: number; grade: string; paragraphs: string[] }>;
};

/**
 * Find each person's zenith star (two calculations in parallel) and read the pair through the traditional planetary
 * friendships. Nothing is stored; names are only used to label the text.
 */
export async function compareCompatibility(body: unknown, calculate = requestRepresentativeStar): Promise<CompatibilityResponse> {
  const request = requestSchema.parse(body);
  const inputs = await traceStage("validation", () => request.people.map(person => normalizePreviewInput(person)));
  const stars = await Promise.all(inputs.map(input => calculate(input)));
  const people = inputs.map((input, index): CompatibilityPerson => {
    const { astro } = stars[index];
    const code = astro.selectedConstellation.code;
    const pair = analysePair({ hipId: astro.selectedStar.id }, { hipId: astro.selectedStar.id });
    return {
      label: input.name || (index === 0 ? "나" : "상대"),
      timeUnknown: Boolean(input.birthTimeUnknown),
      star: { hipId: astro.selectedStar.id, name: astro.selectedStar.displayName, constellationCode: code,
        constellationKo: constellationNames(code)?.nameKo ?? astro.selectedConstellation.nameKo ?? null,
        planetsKo: pair.planets[0].map(planet => PLANET_KO[planet]) },
    };
  }) as [CompatibilityPerson, CompatibilityPerson];
  // Two people with the same name would make the text ambiguous.
  if (people[0].label === people[1].label) people[1].label += " (상대)";
  const pair = analysePair({ hipId: people[0].star.hipId }, { hipId: people[1].star.hipId });
  const label = (p: CompatibilityPerson) => ({ label: p.label, starName: p.star.name });
  const results = Object.fromEntries(RELATIONS.map(relation => [relation, {
    label: RELATION_LABELS[relation], ...pair.scores[relation],
    paragraphs: compatibilityText(relation, pair, label(people[0]), label(people[1])),
  }])) as CompatibilityResponse["results"];
  return { relation: request.relation, people, results };
}

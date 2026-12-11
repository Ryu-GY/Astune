import { getBrightStarCatalog } from "@/lib/astronomy/star-catalog";
import { constellationNames } from "@/lib/astronomy/constellations";
import { STAR_READINGS } from "@/lib/readings/fixtures/star-readings";
import { toGrade } from "@/lib/readings/scoring";
import { decodeShareCode, SHARE_DIMENSIONS, type ShareDimension } from "./share-code";

export const SHARE_LABELS: Record<ShareDimension, string> = { personality: "성향", love: "연애", career: "일", money: "재물" };

export type ShareCard = {
  code: string;
  hipId: number;
  starName: string;
  constellationKo: string;
  constellationCode: string;
  keywords: string[];
  timeUnknown: boolean;
  scores: { dimension: ShareDimension; label: string; score: number; grade: string }[];
};

/** Resolve a share code to card data. Only stars a reading can actually pick are accepted. */
export function shareCardFromCode(code: string): ShareCard | null {
  const decoded = decodeShareCode(code);
  if (!decoded) return null;
  const star = getBrightStarCatalog().find(item => item.hipId === decoded.hipId);
  if (!star) return null;
  return {
    code,
    hipId: star.hipId,
    starName: star.name,
    constellationKo: constellationNames(star.constellationCode)?.nameKo ?? star.constellationName,
    constellationCode: star.constellationCode,
    keywords: (STAR_READINGS.find(item => item.hipId === star.hipId)?.keywords ?? []).slice(0, 3),
    timeUnknown: decoded.timeUnknown,
    scores: SHARE_DIMENSIONS.map(dimension => {
      const score = decoded.scores[dimension];
      return { dimension, label: SHARE_LABELS[dimension], score, grade: toGrade(score) };
    }),
  };
}

import { DateTime } from "luxon";
import { z } from "zod";
import { AppError } from "@/lib/errors/app-error";
import { getBrightStarCatalog } from "@/lib/astronomy/star-catalog";
import { constellationNames } from "@/lib/astronomy/constellations";
import { STAR_NATURES } from "@/lib/readings/star-natures";
import { PLANET_KO } from "@/lib/compatibility/texts";
import type { DailyHoroscope } from "@/types/horoscope";
import { dailyThemes } from "./daily-content";
import { DAY_RULERS, WEEKDAY_RULER, dayBond, type DayBond } from "./day-rulers";

export const dailyHoroscopeInputSchema = z.object({ starId: z.number().int().positive() }).strict();

/** The stars a reading can pick: every one has a portrait, and most a traditional nature. */
export function horoscopeStars() {
  return getBrightStarCatalog().map(star => ({
    hipId: star.hipId, name: star.name,
    constellationKo: constellationNames(star.constellationCode)?.nameKo ?? star.constellationCode,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

/** 을/를 by the final syllable's batchim. */
function withObject(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (code >= 0 && code < 11172 && code % 28 ? "을" : "를");
}

const MOOD: Record<DayBond, string> = { kin: "빛나는 날", friend: "순풍의 날", enemy: "숨 고르는 날", neutral: "고요한 날" };

export function createDailyHoroscope(input: unknown, now: Date = new Date()): DailyHoroscope {
  const { starId } = dailyHoroscopeInputSchema.parse(input);
  const star = getBrightStarCatalog().find(item => item.hipId === starId);
  if (!star) throw new AppError("운세를 볼 수 있는 별이 아니에요. 별 찾기에서 나온 별을 골라 주세요.", { code: "STAR_NOT_FOUND", statusCode: 404 });
  const today = DateTime.fromJSDate(now, { zone: "Asia/Seoul" });
  const date = today.toISODate()!;
  const rulerId = WEEKDAY_RULER[today.weekday];
  const ruler = DAY_RULERS[rulerId];
  const planets = STAR_NATURES[starId]?.planets ?? [];
  const [main, lesser] = planets;
  const bond = dayBond(main, rulerId);
  const constellation = constellationNames(star.constellationCode);

  const opening = `오늘은 ${ruler.weekday}, ${ruler.name}의 날이에요. ${ruler.name}은 ${withObject(ruler.domain)} 맡아요.`;
  const bondLine = !main ? `당신의 별 ${star.name}, 이 별은 옛 기록에 행성의 성질이 남지 않은 별이라, 오늘의 기운을 어느 쪽에도 치우치지 않고 담담하게 받아들이는 날이에요.`
    : bond === "kin" ? `${star.name}도 ${ruler.name}의 별이라, 오늘은 당신 본래의 기운이 가장 자연스럽게 빛나는 날이에요.`
    : bond === "friend" ? `${star.name}의 ${PLANET_KO[main]}과 오늘의 ${ruler.name}은 서로 돕는 사이라, 순풍을 타듯 일이 풀리기 쉬운 날이에요.`
    : `${star.name}의 ${PLANET_KO[main]}과 오늘의 ${ruler.name}은 서로 맞서는 사이라, 평소보다 부딪힘이 생기기 쉬운 날이에요. 속도를 조금 늦추면 오히려 힘이 돼요.`;
  const lesserBond = lesser ? dayBond(lesser, rulerId) : null;
  const lesserLine = !lesser ? "" : lesserBond === "kin" ? ` 조금 섞인 ${PLANET_KO[lesser]}의 기운도 오늘의 행성과 같아 하루에 힘을 보태요.`
    : lesserBond === "friend" ? ` 조금 섞인 ${PLANET_KO[lesser]}의 기운은 오늘과 잘 어울려 하루에 여유를 더해요.`
    : ` 조금 섞인 ${PLANET_KO[lesser]}의 기운은 오늘과 살짝 어긋나, 작은 신경 쓰임이 생길 수 있어요.`;

  // Calendar days, not elapsed 24-hour periods in a user's local zone.
  const day = Math.floor(DateTime.fromISO(date, { zone: "UTC" }).toMillis() / 86400000);
  const theme = dailyThemes[(day + starId) % dailyThemes.length];
  return {
    date, timeZone: "Asia/Seoul", refreshAt: today.plus({ days: 1 }).startOf("day").toISO()!,
    star: {
      hipId: starId, name: star.name, constellationKo: constellation?.nameKo ?? star.constellationCode,
      illustrationSrc: constellation?.illustrationSrc ?? null, planetsKo: planets.map(p => PLANET_KO[p]),
    },
    ruler: { id: rulerId, name: ruler.name, weekday: ruler.weekday, domain: ruler.domain },
    bond, mood: MOOD[bond],
    keyword: theme.keyword, title: theme.title,
    summary: `${opening} ${bondLine}${lesserLine} ${theme.summary}`,
    sections: [
      { id: "love", title: "연애 · 관계", body: `${ruler.love} ${theme.love}` },
      { id: "work", title: "일 · 공부", body: `${ruler.work} ${theme.work}` },
      { id: "money", title: "금전 · 소비", body: `${ruler.money} ${theme.money}` },
    ],
    action: theme.action,
    lucky: { color: ruler.color, colorHex: ruler.colorHex, number: ruler.number },
  };
}

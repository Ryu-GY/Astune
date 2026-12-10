import type { Planet } from "@/lib/readings/star-natures";

/**
 * The traditional planetary days: each weekday is ruled by one of the seven classical planets, the order
 * Korean weekday names still keep (화요일 Mars, 수요일 Mercury, 목요일 Jupiter, 금요일 Venus, 토요일 Saturn,
 * 일요일 the Sun, 월요일 the Moon). Colours follow the usual planetary correspondences and numbers the order of
 * each planet's magic square (Agrippa, De occulta philosophia II.22: Saturn 3 … Moon 9).
 */
export type DayRuler = Planet | "sun" | "moon";
type RulerInfo = {
  name: string; weekday: string; domain: string;
  love: string; work: string; money: string;
  color: string; colorHex: string; number: number;
};

export const DAY_RULERS: Record<DayRuler, RulerInfo> = {
  sun: { name: "태양", weekday: "일요일", domain: "빛과 자존, 드러나는 힘",
    love: "태양의 날에는 마음을 숨기기보다 당당하게 보여 줄 때 관계가 밝아져요.",
    work: "이름을 걸고 나서는 일, 내 생각을 드러내는 자리에 힘이 실리는 날이에요.",
    money: "체면을 위한 지출이 커지기 쉬운 날이라, 나를 위한 것인지 보여 주기 위한 것인지 한 번 구분해 보세요.",
    color: "골드", colorHex: "#c9a94e", number: 6 },
  moon: { name: "달", weekday: "월요일", domain: "마음과 기분, 돌봄과 일상",
    love: "달의 날에는 큰 말보다 작은 돌봄이 마음에 오래 남아요.",
    work: "익숙한 일을 차분히 이어 가며 리듬을 되찾기 좋은 날이에요.",
    money: "기분에 따라 쓰는 돈이 늘기 쉬운 날이라, 생활에 꼭 필요한 것부터 챙겨 보세요.",
    color: "실버 화이트", colorHex: "#d9dadc", number: 9 },
  mars: { name: "화성", weekday: "화요일", domain: "용기와 결단, 경쟁과 열기",
    love: "화성의 날에는 솔직함이 무기가 되지만, 말이 날카로워지지 않게 한 박자 쉬어 가세요.",
    work: "미뤄 둔 결정을 내리거나 막힌 일을 밀고 나가기 좋은 날이에요.",
    money: "충동적인 결제가 늘기 쉬운 날이에요. 큰 지출은 하루 미뤄 두어도 괜찮아요.",
    color: "크림슨 레드", colorHex: "#a8433a", number: 5 },
  mercury: { name: "수성", weekday: "수요일", domain: "말과 배움, 거래와 연결",
    love: "수성의 날에는 가벼운 대화와 재치 있는 메시지가 관계에 생기를 더해요.",
    work: "글을 쓰고 정리하고 연락을 돌리는 일, 배우는 일에 손이 잘 가는 날이에요.",
    money: "비교하고 따져 보는 눈이 밝아지는 날이라, 조건을 꼼꼼히 읽어 보기 좋아요.",
    color: "스카이 블루", colorHex: "#7f9fb8", number: 8 },
  jupiter: { name: "목성", weekday: "목요일", domain: "너그러움과 확장, 배움과 행운",
    love: "목성의 날에는 너그러운 마음이 관계를 넉넉하게 만들어요.",
    work: "큰 그림을 그리거나 도움을 청하고 베풀기 좋은 날이에요.",
    money: "기회가 넓어 보이는 날이지만, 지나친 낙관으로 씀씀이가 커지지 않게 살펴보세요.",
    color: "로열 퍼플", colorHex: "#6c5a8a", number: 4 },
  venus: { name: "금성", weekday: "금요일", domain: "사랑과 아름다움, 즐거움과 조화",
    love: "금성의 날에는 다정한 말 한마디와 작은 선물이 평소보다 크게 닿아요.",
    work: "사람 사이를 부드럽게 잇는 일, 보기 좋게 다듬는 일에 감각이 살아나는 날이에요.",
    money: "예쁜 것과 즐거운 경험에 마음이 가는 날이라, 만족이 오래 남는 쪽을 골라 보세요.",
    color: "에메랄드 그린", colorHex: "#4f8a6b", number: 7 },
  saturn: { name: "토성", weekday: "토요일", domain: "인내와 책임, 구조와 마무리",
    love: "토성의 날에는 들뜬 설렘보다 지켜 온 약속이 관계를 단단하게 해요.",
    work: "정리하고 점검하고 끝맺는 일에 집중이 잘 되는 날이에요.",
    money: "아끼고 모으는 데 힘이 실리는 날이에요. 고정 지출을 점검해 보기 좋아요.",
    color: "차콜 블랙", colorHex: "#3d3b38", number: 3 },
};

/** Luxon weekday (1 = Monday … 7 = Sunday) to its ruling planet. */
export const WEEKDAY_RULER: Record<number, DayRuler> = { 1: "moon", 2: "mars", 3: "mercury", 4: "jupiter", 5: "venus", 6: "saturn", 7: "sun" };

/**
 * Lilly's table for the lights: the Sun's only enemy is Saturn, the Moon's only enemy is Mars. Between the five
 * planets the compatibility table applies (Mars is at odds with Saturn, Jupiter and Mercury; Venus with Saturn).
 */
const ENEMIES = new Set(["mars:saturn", "jupiter:mars", "mars:mercury", "saturn:venus", "saturn:sun", "mars:moon"]);
export type DayBond = "kin" | "friend" | "enemy" | "neutral";
export function dayBond(star: Planet | undefined, ruler: DayRuler): DayBond {
  if (!star) return "neutral";
  if (star === ruler) return "kin";
  return ENEMIES.has([star, ruler].sort().join(":")) ? "enemy" : "friend";
}

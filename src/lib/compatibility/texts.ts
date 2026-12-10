import type { Planet } from "@/lib/readings/star-natures";
import type { Bond, PairAnalysis, Relation } from "./rules";

export const PLANET_KO: Record<Planet, string> = { jupiter: "목성", venus: "금성", mercury: "수성", mars: "화성", saturn: "토성" };

/** Every planet name ends in 성, so the particles that follow are always 은, 과, 이, 을. */
function nature(planets: Planet[]) {
  if (!planets.length) return null;
  return planets[1] ? `${PLANET_KO[planets[0]]}에 ${PLANET_KO[planets[1]]}이 조금 섞인 기질` : `${PLANET_KO[planets[0]]}의 기질`;
}

const BOND_LINE: Record<Bond, (a: string, b: string) => string> = {
  friend: (a, b) => `옛 점성가들은 ${a}과 ${b}을 서로 돕는 친구 행성으로 보았습니다. 한쪽의 기운이 다른 쪽을 북돋우는 짝입니다.`,
  kin: a => `둘 다 ${a}을 중심에 둔 별이라, 말하지 않아도 통하는 부분이 많은 대신 약한 부분도 닮기 쉽습니다.`,
  enemy: (a, b) => `옛 점성가들은 ${a}과 ${b}을 서로 맞서는 행성으로 보았습니다. 끌리는 만큼 부딪히기도 쉬워서, 차이를 이해하는 데서 관계의 깊이가 생깁니다.`,
};

const LEVEL_TEXT: Record<Relation, Record<PairAnalysis["level"], string>> = {
  love: {
    good: "연애에서는 서로의 기운이 자연스럽게 맞물리는 조합입니다. 처음 만났을 때부터 편안함과 설렘이 함께 오고, 함께 있을수록 각자의 좋은 면이 더 또렷해지는 관계로 읽힙니다. 다툼이 생겨도 오래 끌지 않고 다시 서로에게 돌아오는 힘이 있습니다.",
    mixed: "연애에서는 끌림과 어긋남이 함께 있는 조합입니다. 서로에게 없는 것을 가진 상대라 새롭고 흥미롭지만, 감정을 표현하는 속도나 방식이 달라 오해가 생기기도 합니다. 그 차이를 알아 가는 과정 자체가 이 관계의 이야기가 됩니다.",
    hard: "연애에서는 강하게 끌리면서도 자주 부딪히는 조합입니다. 전통적으로 맞서는 기운이라 감정의 온도가 높고, 작은 일도 크게 느껴지기 쉽습니다. 다만 이런 관계는 서로를 가장 크게 바꿔 놓기도 해, 오래 남는 인연이 되는 경우도 많습니다.",
  },
  friend: {
    good: "친구로서는 같이 있으면 시간이 금방 가는 조합입니다. 관심사가 달라도 대화가 잘 이어지고, 힘든 일이 있을 때 먼저 떠오르는 사람이 되기 쉽습니다. 오래 연락이 뜸해도 다시 만나면 어제 본 것처럼 편한 사이로 읽힙니다.",
    mixed: "친구로서는 서로 다른 세계를 보여 주는 조합입니다. 늘 같은 생각을 하지는 않지만, 그래서 혼자서는 하지 않았을 경험을 함께하게 됩니다. 거리를 적당히 두는 편이 오히려 관계를 오래가게 합니다.",
    hard: "친구로서는 처음엔 서로 낯설거나 경쟁심이 생기기 쉬운 조합입니다. 기질이 맞서는 만큼 의견이 갈리는 일이 잦지만, 그 과정을 지나고 나면 누구보다 솔직한 말을 해 주는 사이가 되기도 합니다.",
  },
  family: {
    good: "가족으로서는 서로에게 든든한 버팀목이 되는 조합입니다. 집안의 큰일 앞에서 자연스럽게 역할이 나뉘고, 말로 하지 않아도 서로의 사정을 헤아리는 편입니다. 함께 지낸 시간이 쌓일수록 믿음도 깊어지는 관계로 읽힙니다.",
    mixed: "가족으로서는 정은 깊지만 생활의 방식이 조금씩 다른 조합입니다. 같은 일도 서로 다르게 받아들여 작은 서운함이 생기기 쉽지만, 결정적인 순간에는 한편이 되는 관계입니다.",
    hard: "가족으로서는 서로를 아끼면서도 부딪히는 일이 잦은 조합입니다. 기질이 맞서 같은 공간에 오래 있으면 긴장이 쌓이기 쉽고, 그만큼 서로의 다름을 인정하는 순간이 관계의 전환점이 됩니다.",
  },
  work: {
    good: "동료로서는 손발이 잘 맞는 조합입니다. 한 사람이 시작한 일을 다른 사람이 자연스럽게 이어 받고, 서로의 강점이 겹치지 않아 함께할 때 결과가 커집니다. 처음 같이 일해도 오래 호흡을 맞춘 것처럼 보이기 쉽습니다.",
    mixed: "동료로서는 일하는 속도와 방식이 다른 조합입니다. 역할만 분명히 나누면 서로의 빈틈을 채워 주지만, 같은 일을 같은 방식으로 하려 하면 답답함이 생기기 쉽습니다.",
    hard: "동료로서는 긴장감이 있는 조합입니다. 판단 기준이 달라 의견이 자주 엇갈리지만, 그 덕분에 혼자서는 놓쳤을 문제를 서로 짚어 주기도 합니다. 경쟁이 협력으로 바뀌는 순간 가장 큰 성과를 내는 관계입니다.",
  },
};

/** Two stars of the same main planet: alike rather than complementary, whatever the overall level. */
const KIN_TEXT: Record<Relation, string> = {
  love: "연애에서는 서로를 거울처럼 비추는 조합입니다. 좋아하는 것과 싫어하는 것이 비슷해 금세 가까워지고, 상대의 마음을 설명 없이도 알아차리는 순간이 많습니다. 다만 같은 약점도 함께 가지고 있어, 한쪽이 흔들릴 때 다른 쪽도 같이 흔들리기 쉬운 관계입니다.",
  friend: "친구로서는 처음 만나도 오래 알던 사이 같은 조합입니다. 웃음이 터지는 지점과 화가 나는 지점이 비슷해 함께 있으면 편하고, 서로의 고민도 쉽게 이해합니다. 비슷한 만큼 같은 실수를 함께 저지르기도 하는 사이입니다.",
  family: "가족으로서는 닮은 기질을 나눈 조합입니다. 생활의 리듬과 판단 방식이 비슷해 말하지 않아도 손발이 맞지만, 고집을 부리는 지점도 같아 한번 부딪히면 둘 다 쉽게 물러서지 않습니다.",
  work: "동료로서는 일하는 방식이 닮은 조합입니다. 속도와 기준이 비슷해 호흡을 맞추는 데 시간이 거의 들지 않지만, 둘 다 같은 부분을 놓치기 쉬워 빈틈이 겹칠 수 있습니다.",
};

const ROLE: Record<Relation, Record<Planet, string>> = {
  love: {
    jupiter: "너그러운 마음으로 관계에 여유와 믿음을 불어넣는 쪽입니다",
    venus: "다정한 표현과 분위기로 관계를 따뜻하게 만드는 쪽입니다",
    mercury: "대화와 재치로 관계에 새로운 이야기를 더하는 쪽입니다",
    mars: "열정적으로 다가가 관계에 불을 붙이는 쪽입니다",
    saturn: "약속을 오래 지키며 관계를 단단하게 붙드는 쪽입니다",
  },
  friend: {
    jupiter: "넉넉한 마음으로 친구들을 모으고 챙기는 쪽입니다",
    venus: "함께 있는 시간을 즐겁고 편안하게 만드는 쪽입니다",
    mercury: "끊이지 않는 이야기와 새로운 정보를 가져오는 쪽입니다",
    mars: "같이 도전하고 움직이자고 먼저 이끄는 쪽입니다",
    saturn: "필요할 때 묵묵히 곁을 지키는 믿음직한 쪽입니다",
  },
  family: {
    jupiter: "집안에 여유와 웃음을 더하고 어른스럽게 감싸는 쪽입니다",
    venus: "집안의 분위기를 부드럽게 하고 마음을 잇는 쪽입니다",
    mercury: "소식을 전하고 서로의 이야기를 이어 주는 쪽입니다",
    mars: "어려운 일 앞에서 가족을 지키려 먼저 나서는 쪽입니다",
    saturn: "책임감 있게 집안의 기둥 역할을 맡는 쪽입니다",
  },
  work: {
    jupiter: "큰 그림을 보고 방향과 기회를 가져오는 쪽입니다",
    venus: "사람 사이를 부드럽게 하고 결과물의 완성도를 높이는 쪽입니다",
    mercury: "정보를 정리하고 계획과 소통을 맡는 쪽입니다",
    mars: "추진력 있게 일을 밀고 나가는 쪽입니다",
    saturn: "꼼꼼하게 마무리하고 오래가는 기반을 만드는 쪽입니다",
  },
};

export type PersonLabel = { label: string; starName: string };

/** Three paragraphs: the two stars and their planetary bond, the relation at this level, and each person's role. */
export function compatibilityText(relation: Relation, pair: PairAnalysis, a: PersonLabel, b: PersonLabel): string[] {
  const [pa, pb] = pair.planets;
  const na = nature(pa), nb = nature(pb);
  const side = (p: PersonLabel) => p.label === "나" ? "나는" : `${p.label} 쪽은`;
  const unknown = "옛 기록에 성질이 남지 않은 남쪽 하늘의 별이라 어느 쪽에도 치우치지 않은 기운으로 읽습니다";
  const natures = na && nb ? `${side(a)} ${na}을, ${side(b)} ${nb}을 타고났습니다.`
    : na ? `${side(a)} ${na}을 타고났고, ${b.label}의 별은 ${unknown}.`
    : nb ? `${side(b)} ${nb}을 타고났고, ${a.label}의 별은 ${unknown}.`
    : `두 별 모두 ${unknown}.`;
  const bond = pair.mainBond ? BOND_LINE[pair.mainBond](PLANET_KO[pa[0]], PLANET_KO[pb[0]]) : "";
  const intro = [`${a.label}의 별은 ${a.starName}, ${b.label}의 별은 ${b.starName}입니다.`, natures, bond].filter(Boolean).join(" ");
  const role = (p: PersonLabel, planets: Planet[]) => planets[0]
    ? `${p.label === "나" ? "나는" : `${p.label} 쪽은`} ${ROLE[relation][planets[0]]}.` : "";
  const roles = pa[0] && pa[0] === pb[0]
    ? `두 사람 모두 ${ROLE[relation][pa[0]].replace(/쪽입니다$/, "쪽이라")}, 같은 자리를 두고 겹치기 쉬운 짝입니다.`
    : [role(a, pa), role(b, pb)].filter(Boolean).join(" ");
  const middle = pair.mainBond === "kin" ? KIN_TEXT[relation] : LEVEL_TEXT[relation][pair.level];
  return [intro, middle, roles].filter(Boolean);
}

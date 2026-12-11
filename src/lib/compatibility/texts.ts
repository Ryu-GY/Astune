import type { Planet } from "@/lib/readings/star-natures";
import type { Bond, PairAnalysis, Relation } from "./rules";

export const PLANET_KO: Record<Planet, string> = { jupiter: "목성", venus: "금성", mercury: "수성", mars: "화성", saturn: "토성" };

/** Every planet name ends in 성, so the particles that follow are always 은, 과, 이, 을. */
function nature(planets: Planet[]) {
  if (!planets.length) return null;
  return planets[1] ? `${PLANET_KO[planets[0]]}에 ${PLANET_KO[planets[1]]}이 조금 섞인 기질` : `${PLANET_KO[planets[0]]}의 기질`;
}

const BOND_LINE: Record<Bond, (a: string, b: string) => string> = {
  friend: (a, b) => `옛 점성가들은 ${a}과 ${b}을 서로 돕는 친구 행성으로 보았습니다. 한쪽이 다른 쪽의 기운을 북돋워 주는 짝입니다.`,
  kin: a => `둘 다 ${a}을 중심에 둔 별입니다. 말하지 않아도 통하는 게 많은 대신, 약한 곳도 서로 닮았습니다.`,
  enemy: (a, b) => `옛 점성가들은 ${a}과 ${b}을 서로 맞서는 행성으로 보았습니다. 끌리는 만큼 잘 부딪히고, 그 차이를 이해해 가면서 관계가 깊어집니다.`,
};

const LEVEL_TEXT: Record<Relation, Record<PairAnalysis["level"], string>> = {
  love: {
    good: "연애에서는 두 사람의 기운이 잘 맞물립니다. 처음 만날 때부터 편안함과 설렘이 같이 오고, 함께 있을수록 서로의 좋은 면이 더 또렷해집니다. 다퉈도 오래 끌지 않고 금방 서로에게 돌아옵니다.",
    mixed: "연애에서는 끌림과 어긋남이 반반입니다. 내게 없는 것을 가진 사람이라 새롭고 흥미롭지만, 감정을 드러내는 속도와 방식이 달라 오해가 생기곤 합니다. 그 차이를 하나씩 알아 가는 과정이 곧 두 사람의 이야기가 됩니다.",
    hard: "연애에서는 강하게 끌리면서도 자주 부딪힙니다. 맞서는 기운끼리라 감정의 온도가 높고, 사소한 일도 크게 번지기 쉽습니다. 그래도 이런 사이가 서로를 가장 많이 바꿔 놓고, 오래 기억에 남는 인연이 되곤 합니다.",
  },
  friend: {
    good: "친구로서는 같이 있으면 시간이 금방 갑니다. 관심사가 달라도 이야기가 끊기지 않고, 힘든 일이 생기면 먼저 떠오르는 사람이 됩니다. 한동안 연락이 뜸해도 다시 만나면 어제 본 것처럼 편합니다.",
    mixed: "친구로서는 서로에게 다른 세계를 보여 주는 사이입니다. 생각이 늘 같지는 않아서, 혼자라면 안 했을 경험을 같이 하게 됩니다. 너무 붙어 있기보다 적당히 거리를 둘 때 더 오래갑니다.",
    hard: "친구로서는 처음엔 서로 낯설거나 은근히 경쟁하게 되는 사이입니다. 기질이 맞서니 의견도 자주 갈립니다. 그 시기를 넘기고 나면 누구보다 솔직한 말을 해 주는 친구가 되기도 합니다.",
  },
  family: {
    good: "가족으로서는 서로에게 든든한 버팀목입니다. 집안에 큰일이 생기면 누가 시키지 않아도 역할이 나뉘고, 말하지 않아도 서로의 사정을 헤아립니다. 함께 지낸 시간이 쌓일수록 믿음도 깊어집니다.",
    mixed: "가족으로서는 정은 깊은데 사는 방식이 조금씩 다릅니다. 같은 일도 다르게 받아들여 작은 서운함이 생기지만, 정말 중요한 순간에는 한편이 됩니다.",
    hard: "가족으로서는 서로 아끼면서도 자주 부딪힙니다. 기질이 맞서서 한 공간에 오래 있으면 긴장이 쌓이기 쉽습니다. 서로 다르다는 걸 인정하는 순간이 이 관계의 전환점이 됩니다.",
  },
  work: {
    good: "동료로서는 손발이 잘 맞습니다. 한 사람이 시작한 일을 다른 사람이 자연스럽게 이어받고, 잘하는 게 겹치지 않아 같이 할 때 결과가 커집니다. 처음 같이 일하는데도 오래 호흡을 맞춘 사이처럼 보입니다.",
    mixed: "동료로서는 일하는 속도와 방식이 다릅니다. 역할을 분명히 나누면 서로의 빈틈을 메워 주지만, 같은 일을 같은 방식으로 하려 들면 서로 답답해집니다.",
    hard: "동료로서는 늘 약간의 긴장이 있습니다. 판단 기준이 달라 의견이 자주 엇갈리는데, 덕분에 혼자라면 놓쳤을 문제를 서로 짚어 줍니다. 경쟁이 협력으로 바뀌는 순간 가장 큰 성과가 나옵니다.",
  },
};

/** Two stars of the same main planet: alike rather than complementary, whatever the overall level. */
const KIN_TEXT: Record<Relation, string> = {
  love: "연애에서는 서로를 거울처럼 비춥니다. 좋아하는 것과 싫어하는 것이 비슷해 금세 가까워지고, 설명하지 않아도 마음을 알아챕니다. 다만 약점까지 닮아서 한쪽이 흔들리면 다른 쪽도 같이 흔들립니다.",
  friend: "친구로서는 처음 만나도 오래 알던 사이 같습니다. 웃음이 터지는 데도, 화가 나는 데도 비슷해서 같이 있으면 편하고 고민도 쉽게 통합니다. 닮은 만큼 같은 실수를 나란히 하기도 합니다.",
  family: "가족으로서는 기질을 나눠 가진 듯 닮았습니다. 생활 리듬과 판단 방식이 비슷해 말없이도 손발이 맞지만, 고집부리는 지점도 같아서 한번 부딪히면 둘 다 잘 안 물러섭니다.",
  work: "동료로서는 일하는 방식이 닮았습니다. 속도와 기준이 비슷해 호흡을 맞추는 데 시간이 거의 안 들지만, 둘 다 같은 곳을 놓치기 쉬워 빈틈도 겹칩니다.",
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
  const unknown = "옛 기록에 성질이 남지 않은 남쪽 하늘의 별이라 어느 쪽에도 치우치지 않은 기운으로 봅니다";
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

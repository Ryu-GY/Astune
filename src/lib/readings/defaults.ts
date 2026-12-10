import type { ScoreDimension, SectionType } from "./types";

export const SECTION_ORDER: SectionType[] = [
  "overview",
  "personality",
  "love",
  "career",
  "money",
];

export const SECTION_TITLES: Record<SectionType, string> = {
  overview: "총평",
  personality: "성향",
  love: "연애",
  career: "일과 커리어",
  money: "재물",
};

export const DEFAULT_TEMPLATES: Record<SectionType, string> = {
  overview:
    "계산된 별은 {starName}(HIP {starId})입니다. 이 별의 개별 해설은 아직 준비되지 않았습니다. 현재 고유 해설은 기본 계산 대상 93개 별에 제공됩니다.",
  personality:
    "{starName}의 성향 해설이 아직 준비되지 않았습니다.",
  love:
    "{starName}의 연애 해설이 아직 준비되지 않았습니다.",
  career:
    "{starName}의 일과 커리어 해설이 아직 준비되지 않았습니다.",
  money:
    "{starName}의 재물 해설이 아직 준비되지 않았습니다.",
};

export const SCORE_DIMENSIONS: ScoreDimension[] = ["personality", "love", "career", "money"];

export const KEYWORD_EFFECTS: Record<string, Partial<Record<ScoreDimension, number>>> = {
  leadership: { personality: 4, career: 8 },
  "리더십": { personality: 4, career: 8 },
  initiative: { personality: 3, career: 7 },
  "주도성": { personality: 3, career: 7 },
  expressive: { personality: 7, love: 3 },
  "표현력": { personality: 7, love: 3 },
  drive: { personality: 3, career: 7 },
  "추진력": { personality: 3, career: 7 },
  charisma: { personality: 6, career: 4 },
  "카리스마": { personality: 6, career: 4 },
  romantic: { love: 8 },
  "연애운": { love: 8 },
  intuitive: { personality: 4, love: 5 },
  "직관": { personality: 4, love: 5 },
  stable: { money: 7, career: 3 },
  "안정": { money: 7, career: 3 },
  strategic: { career: 6, money: 5 },
  "전략": { career: 6, money: 5 },
  balanced: { love: 3, money: 3 },
  "균형": { love: 3, money: 3 },
  focus: { career: 5, money: 2 },
  "몰입": { career: 5, money: 2 },
};

/** Each star keyword leans one score toward that dimension; used alongside KEYWORD_EFFECTS. */
export const KEYWORD_DIMENSIONS: Record<string, ScoreDimension> = {
  "자립": "personality", "자부심": "personality", "개성": "personality", "자기호흡": "personality", "존재감": "personality", "독립": "personality", "독립성": "personality", "원칙": "personality", "진정성": "personality", "품위": "personality", "용기": "personality", "침착함": "personality", "중심성": "personality", "자신감": "personality", "의지": "personality", "내면성": "personality", "내적 중심": "personality", "대담함": "personality", "자기확신": "personality", "당당함": "personality", "단단함": "personality", "조용한 의지": "personality", "깊이": "personality", "인내": "personality", "내적 상상": "personality", "깊은 감각": "personality", "강렬함": "personality", "선명함": "personality", "이상": "personality", "상상력": "personality", "침잠": "personality", "절제": "personality", "중심": "personality", "일관성": "personality", "명료함": "personality", "통찰": "personality", "회복력": "personality", "회복": "personality", "유연함": "personality", "개척": "personality", "도전": "personality", "거리감": "personality", "직감": "personality",
  "배려": "love", "온기": "love", "협력": "love", "친밀감": "love", "포용": "love", "연결": "love", "세심함": "love", "교감": "love", "감응": "love", "이해": "love", "민감성": "love", "공감": "love", "온정": "love", "세밀한 관계": "love", "다정한 존재감": "love", "일상적 교감": "love", "자유로운 교류": "love", "수용": "love", "상호성": "love", "지지": "love", "격려": "love", "상호보완": "love", "조화": "love", "합력": "love", "표현": "love", "언어": "love", "유연한 전달": "love", "기민한 표현": "love", "미감": "love", "신뢰": "love", "충직함": "love", "보호": "love", "보호성": "love", "판단의 온기": "love", "연결점": "love", "경험 연결": "love", "반응": "love", "반응력": "love", "다채로움": "love", "체험": "love",
  "책임감": "career", "결단": "career", "실력": "career", "완성도": "career", "순발력": "career", "판단": "career", "판단력": "career", "정교함": "career", "조율": "career", "조직력": "career", "설계": "career", "설계력": "career", "마무리": "career", "기동성": "career", "선제성": "career", "설득": "career", "설득력": "career", "방향": "career", "방향감": "career", "추진 방향": "career", "실행 조율": "career", "현장 조율": "career", "분명한 안내": "career", "명료한 출발": "career", "책임 있는 판단": "career", "전개": "career", "넓은 시야": "career", "긴 시야": "career", "다각도": "career", "종합": "career", "통합": "career", "구성": "career", "구조": "career", "재구성": "career", "집중력": "career", "집중": "career", "몰입의 지속": "career", "언어화": "career", "검증": "career", "평가": "career", "분별": "career", "섬세한 분별": "career", "집요한 질문": "career", "변화 감지": "career", "전환": "career", "전환점": "career", "경험 전환": "career", "확장": "career", "응집력": "career", "협응": "career", "정렬": "career", "기민함": "career", "관찰": "career", "경험적 판단": "career", "실천 지식": "career", "복합적 이해": "career", "공정함": "career", "선택": "career",
  "현실감": "money", "생활력": "money", "실용성": "money", "실용": "money", "실질성": "money", "지구력": "money", "지속성": "money", "유지력": "money", "연속성": "money", "충실함": "money", "기반": "money", "견고함": "money", "질서": "money", "대비": "money", "여유": "money", "경계": "money", "균형 유지": "money", "유연한 기준": "money", "적응": "money", "기억": "money", "지원": "money",
};

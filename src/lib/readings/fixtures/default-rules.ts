import type { InterpretationRule, RuleVersion } from "../types";
import { STAR_READINGS } from "./star-readings";
import { DEFAULT_TEMPLATES } from "../defaults";

export const DEFAULT_RULE_VERSION: RuleVersion = {
  id: "rv_builtin_2026q4_v4",
  versionCode: "2026Q4_v4",
  status: "PUBLISHED",
  publishedAt: "2026-12-10T00:00:00Z",
  note: "93개 개별 별 해설을 전통 항성 점성술의 행성 성질(프톨레마이오스)에 맞춤. 별 고유 첫 문단 + 행성 성질 2문단, 5영역 각 3문단.",
};

export const DEFAULT_INTERPRETATION_RULES: InterpretationRule[] = [
  {
    id: "ir_global_unavailable_v4",
    ruleVersionId: DEFAULT_RULE_VERSION.id,
    scopeType: "global",
    priority: 10,
    keywords: [],
    templates: DEFAULT_TEMPLATES,
  },
  ...STAR_READINGS.map(({ hipId, keywords, templates }): InterpretationRule => ({
    id: `ir_star_${hipId}_v4`,
    ruleVersionId: DEFAULT_RULE_VERSION.id,
    scopeType: "star",
    starId: hipId,
    priority: 200,
    keywords,
    templates
  })),
];

import type { InterpretationRule, RuleVersion } from "../types";
import { STAR_READINGS } from "./star-readings";
import { DEFAULT_TEMPLATES } from "../defaults";

export const DEFAULT_RULE_VERSION: RuleVersion = {
  id: "rv_builtin_2026q4_v9",
  versionCode: "2026Q4_v10",
  status: "PUBLISHED",
  publishedAt: "2026-12-11T00:00:00Z",
  note: "별 198개의 짧던 고유 첫 문단을 구체적인 장면으로 보강(섹션 첫 문단 80자 이상). 별 고유 첫 문단 + 행성 성질 2문단, 5영역 각 3문단.",
};

export const DEFAULT_INTERPRETATION_RULES: InterpretationRule[] = [
  {
    id: "ir_global_unavailable_v9",
    ruleVersionId: DEFAULT_RULE_VERSION.id,
    scopeType: "global",
    priority: 10,
    keywords: [],
    templates: DEFAULT_TEMPLATES,
  },
  ...STAR_READINGS.map(({ hipId, keywords, templates }): InterpretationRule => ({
    id: `ir_star_${hipId}_v9`,
    ruleVersionId: DEFAULT_RULE_VERSION.id,
    scopeType: "star",
    starId: hipId,
    priority: 200,
    keywords,
    templates
  })),
];

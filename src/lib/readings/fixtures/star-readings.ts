import { STAR_PORTRAITS_A } from "./star-portraits-a";
import { STAR_PORTRAITS_B } from "./star-portraits-b";
import { STAR_PORTRAITS_C } from "./star-portraits-c";
import { EXPANDED_PORTRAITS_A } from "./star-portraits-expanded-a";
import { EXPANDED_PORTRAITS_B } from "./star-portraits-expanded-b";
import { EXPANDED_PORTRAITS_C } from "./star-portraits-expanded-c";
import { EXPANDED_PORTRAITS_D } from "./star-portraits-expanded-d";
import { EXPANDED_PORTRAITS_E } from "./star-portraits-expanded-e";
import { EXPANDED_PORTRAITS_F } from "./star-portraits-expanded-f";
import { EXPANDED_PORTRAITS_G } from "./star-portraits-expanded-g";
import { EXPANDED_PORTRAITS_H } from "./star-portraits-expanded-h";
import { RECORDED_PORTRAITS_A } from "./star-portraits-recorded-a";
import { RECORDED_PORTRAITS_B } from "./star-portraits-recorded-b";
import { RECORDED_PORTRAITS_C } from "./star-portraits-recorded-c";
import { RECORDED_PORTRAITS_D } from "./star-portraits-recorded-d";
import { portraitTemplates } from "./star-portrait";
import { CAPELLA_READING } from "./capella";
import { BETELGEUSE_READING } from "./betelgeuse";
import type { RuleTemplates, SectionType } from "../types";
import { STAR_NATURES } from "../star-natures";
import { planetParagraphs } from "./planet-details";

export type StarReading = { hipId: number; keywords: string[]; templates: Required<RuleTemplates> };

export const STAR_READINGS: StarReading[] = [
  { hipId: 24608, keywords: ["책임감", "생활력", "배려"], templates: CAPELLA_READING },
  { hipId: 27989, keywords: ["추진력", "표현력", "몰입"], templates: BETELGEUSE_READING },
  ...[
    ...STAR_PORTRAITS_A, ...STAR_PORTRAITS_B, ...STAR_PORTRAITS_C,
    ...EXPANDED_PORTRAITS_A, ...EXPANDED_PORTRAITS_B, ...EXPANDED_PORTRAITS_C, ...EXPANDED_PORTRAITS_D,
    ...EXPANDED_PORTRAITS_E, ...EXPANDED_PORTRAITS_F, ...EXPANDED_PORTRAITS_G, ...EXPANDED_PORTRAITS_H,
    ...RECORDED_PORTRAITS_A, ...RECORDED_PORTRAITS_B, ...RECORDED_PORTRAITS_C, ...RECORDED_PORTRAITS_D,
  ].map(portrait => ({ hipId: portrait.hipId, keywords: portrait.keywords, templates: portraitTemplates(portrait) })),
].map(withTraditionalNature);

/**
 * Keep each star's own opening paragraph and follow it with the two paragraphs of its traditional planetary nature,
 * so the text reads in the same direction as the scores. Stars with no traditional nature keep their themed text.
 */
function withTraditionalNature(reading: StarReading): StarReading {
  const nature = STAR_NATURES[reading.hipId];
  if (!nature) return reading;
  const templates = Object.fromEntries(Object.entries(reading.templates).map(([section, text]) => {
    const opening = text.split("\n\n")[0];
    return [section, [opening, ...planetParagraphs(nature.planets, section as SectionType, reading.hipId)].join("\n\n")];
  })) as Required<RuleTemplates>;
  return { ...reading, templates };
}

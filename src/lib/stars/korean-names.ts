/**
 * Korean spellings of the best-known star names, so a search for "시리우스" finds Sirius. Search aids only:
 * the app keeps showing the catalogue name. Keyed by that name.
 */
export const KOREAN_STAR_NAMES: Record<string, string[]> = {
  Sirius: ["시리우스"], Canopus: ["카노푸스"], Arcturus: ["아르크투루스"], "Alpha Centauri": ["알파 센타우리", "리길 켄타우루스"],
  Vega: ["베가", "직녀성"], Capella: ["카펠라"], Rigel: ["리겔"], Procyon: ["프로키온"], Achernar: ["아케르나르"],
  Betelgeuse: ["베텔게우스"], Hadar: ["하다르"], Altair: ["알타이르", "견우성"], Acrux: ["아크룩스"], Aldebaran: ["알데바란"],
  Spica: ["스피카"], Antares: ["안타레스"], Pollux: ["폴룩스"], Fomalhaut: ["포말하우트"], Mimosa: ["미모사"],
  Deneb: ["데네브"], Regulus: ["레굴루스"], Adhara: ["아다라"], Castor: ["카스토르"], Gacrux: ["가크룩스"],
  Shaula: ["샤울라"], Bellatrix: ["벨라트릭스"], Elnath: ["엘나트"], Alnilam: ["알닐람"], Alnitak: ["알니타크"],
  Alioth: ["알리오트"], Mirfak: ["미르파크"], Dubhe: ["두베"], Alkaid: ["알카이드"], Polaris: ["폴라리스", "북극성"],
  Alphard: ["알파드"], Hamal: ["하말"], Algieba: ["알기에바"], Denebola: ["데네볼라"], Algol: ["알골"],
  Mizar: ["미자르"], Alcor: ["알코르"], Alcyone: ["알키오네"], Mintaka: ["민타카"], Saiph: ["사이프"],
  Alphecca: ["알페카"], Rasalhague: ["라스알하게"], Kochab: ["코카브"], Diphda: ["디프다"], Markab: ["마르카브"],
  Scheat: ["셰아트"], Alpheratz: ["알페라츠"], Enif: ["에니프"], Menkar: ["멘카르"], Zubenelgenubi: ["주벤엘게누비"],
  Vindemiatrix: ["빈데미아트릭스"], Albireo: ["알비레오"], Sadalmelik: ["사달멜리크"], Nunki: ["눈키"], Algenib: ["알게니브"],
};

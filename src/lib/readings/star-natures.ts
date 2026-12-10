import type { ScoreDimension } from "./types";

/**
 * Traditional fixed-star astrology (Ptolemy, Tetrabiblos I.9) describes each star as being "of the nature of"
 * one or two planets: the first is the main nature, the second the lesser ("and a little of").
 * Stars named individually follow Ptolemy (or Robson, Fixed Stars and Constellations in Astrology, 1923, which
 * restates him); others take the nature Ptolemy gives to their part of the constellation. Constellations of the
 * far southern sky were charted after Ptolemy and have no traditional nature, so they are left out.
 */
export type Planet = "jupiter" | "venus" | "mercury" | "mars" | "saturn";
export interface StarNature { planets: [Planet] | [Planet, Planet]; basis: "star" | "constellation" }

const s = (a: Planet, b?: Planet): StarNature => ({ planets: b ? [a, b] : [a], basis: "star" });
const c = (a: Planet, b?: Planet): StarNature => ({ planets: b ? [a, b] : [a], basis: "constellation" });

export const STAR_NATURES: Record<number, StarNature> = {
  32349: s("jupiter", "mars"),     // Sirius
  30438: s("saturn", "jupiter"),   // Canopus (Argo)
  69673: s("mars", "jupiter"),     // Arcturus
  71683: s("venus", "jupiter"),    // Rigil Kentaurus (Centaur's forefoot)
  71681: c("venus", "jupiter"),    // Toliman, same star system
  68702: s("venus", "jupiter"),    // Hadar
  91262: s("venus", "mercury"),    // Vega
  24608: s("mars", "mercury"),     // Capella
  28360: c("mars", "mercury"),     // Menkalinan (Auriga)
  24436: s("jupiter", "saturn"),   // Rigel
  27989: s("mars", "mercury"),     // Betelgeuse
  25336: s("mars", "mercury"),     // Bellatrix
  26311: s("jupiter", "saturn"),   // Alnilam (belt)
  26727: s("jupiter", "saturn"),   // Alnitak (belt)
  25930: s("jupiter", "saturn"),   // Mintaka (belt)
  27366: c("jupiter", "saturn"),   // Saiph
  37279: s("mercury", "mars"),     // Procyon
  7588: s("jupiter"),              // Achernar, last star of the River
  97649: s("mars", "jupiter"),     // Altair
  60718: c("venus", "jupiter"),    // Acrux, in the Centaur's feet before Crux was split off
  62434: c("venus", "jupiter"),    // Mimosa
  61084: c("venus", "jupiter"),    // Gacrux
  21421: s("mars"),                // Aldebaran
  25428: s("mars"),                // Elnath, tip of the Bull's horn
  65474: s("venus", "mars"),       // Spica
  80763: s("mars", "jupiter"),     // Antares
  37826: s("mars"),                // Pollux
  36850: s("mercury"),             // Castor
  31681: s("mercury", "venus"),    // Alhena
  113368: s("venus", "mercury"),   // Fomalhaut
  102098: s("venus", "mercury"),   // Deneb (Cygnus)
  100453: c("venus", "mercury"),   // Sadr
  102488: c("venus", "mercury"),   // Aljanah
  49669: s("mars", "jupiter"),     // Regulus
  57632: s("saturn", "venus"),     // Denebola
  50583: s("saturn", "venus"),     // Algieba
  33579: c("venus"),               // Adhara, other stars of the Dog
  34444: c("venus"),               // Wezen
  30324: c("venus"),               // Mirzam
  35904: c("venus"),               // Aludra
  15863: s("jupiter", "saturn"),   // Mirfak
  14576: s("saturn", "jupiter"),   // Algol
  90185: s("jupiter", "mars"),     // Kaus Australis (the Bow)
  92855: s("jupiter", "mercury"),  // Nunki
  54061: c("mars"),                // Dubhe (Great Bear)
  53910: c("mars"),                // Merak
  58001: c("mars"),                // Phecda
  62956: c("mars"),                // Alioth
  65378: c("mars"),                // Mizar
  67301: c("mars"),                // Alkaid
  41037: c("saturn", "jupiter"),   // Avior (Argo)
  45238: c("saturn", "jupiter"),   // Miaplacidus
  45556: c("saturn", "jupiter"),   // Aspidiske
  39429: c("saturn", "jupiter"),   // Naos
  39953: c("saturn", "jupiter"),   // Gamma Velorum
  44816: c("saturn", "jupiter"),   // Suhail
  42913: c("saturn", "jupiter"),   // Alsephina
  45941: c("saturn", "jupiter"),   // Markeb
  85927: s("mercury", "mars"),     // Shaula, the sting
  86228: c("mercury", "mars"),     // Sargas
  86670: c("mercury", "mars"),     // Girtab
  78401: s("mars", "saturn"),      // Dschubba, the forehead
  82396: c("mars", "jupiter"),     // Larawag, the body
  68933: c("venus", "mercury"),    // Menkent, the Centaur's human part
  61932: c("venus", "jupiter"),    // Muhlifain
  66657: c("venus", "jupiter"),    // Epsilon Centauri
  71352: c("venus", "jupiter"),    // Eta Centauri
  11767: s("saturn", "venus"),     // Polaris
  72607: c("saturn", "venus"),     // Kochab
  3419: s("saturn"),               // Diphda (Cetus)
  9884: s("mars", "saturn"),       // Hamal
  677: s("jupiter", "venus"),      // Alpheratz
  5447: s("venus"),                // Mirach
  9640: s("venus"),                // Almach
  86032: s("saturn", "venus"),     // Rasalhague
  84012: s("saturn", "venus"),     // Sabik
  46390: s("saturn", "venus"),     // Alphard
  76267: s("venus", "mercury"),    // Alphecca
  3179: s("saturn", "venus"),      // Schedar
  746: c("saturn", "venus"),       // Caph
  4427: c("saturn", "venus"),      // Gamma Cassiopeiae
  87833: s("saturn", "mars"),      // Eltanin (Draco)
  72105: s("mercury", "saturn"),   // Izar
  107315: s("mars", "mercury"),    // Enif
  113881: s("mars", "mercury"),    // Scheat
  113963: s("mars", "mercury"),    // Markab
  105199: s("saturn", "jupiter"),  // Alderamin (Cepheus)
  71860: c("saturn", "mars"),      // Alpha Lupi
};

/**
 * What each planet traditionally rules, as a lean per score (-4..10):
 * Jupiter wealth and good fortune; Venus love and pleasure; Mercury work, skill and trade;
 * Mars courage and drive, but quarrels in love and loss in money; Saturn patience and endurance, but coldness in love.
 */
export const PLANET_LEANS: Record<Planet, Record<ScoreDimension, number>> = {
  jupiter: { personality: 4, love: 3, career: 6, money: 10 },
  venus: { personality: 3, love: 10, career: 1, money: 6 },
  mercury: { personality: 3, love: 2, career: 9, money: 5 },
  mars: { personality: 7, love: -3, career: 7, money: -2 },
  saturn: { personality: 2, love: -4, career: 5, money: 3 },
};

/** The lesser planet in "X and a little of Y" counts for 60%. */
export const SECONDARY_PLANET_WEIGHT = 0.6;

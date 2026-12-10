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
  // Magnitude 2.5–3.0, added with rules v5.
  14135: s("saturn"),              // Menkar (Cetus)
  81377: c("saturn", "venus"),     // Zeta Ophiuchi
  79593: s("saturn", "venus"),     // Yed Prior, the Serpent-bearer's hand
  86742: c("saturn", "venus"),     // Cebalrai
  68002: c("venus", "jupiter"),    // Zeta Centauri, the horse's body
  59196: c("venus", "jupiter"),    // Delta Centauri, the horse's forelegs
  65109: c("venus", "mercury"),    // Iota Centauri, near the human part
  59747: c("venus", "jupiter"),    // Imai (Crux, the Centaur's feet)
  54872: s("saturn", "venus"),     // Zosma, the Lion's back
  47908: c("saturn", "mars"),      // Epsilon Leonis, the Lion's head
  78820: s("mars", "saturn"),      // Acrab, the Scorpion's forehead
  78265: c("mars", "saturn"),      // Fang, forehead
  81266: c("mars", "jupiter"),     // Paikauhale, body
  80112: c("mars", "jupiter"),     // Alniyat, body
  85696: s("mercury", "mars"),     // Lesath, the sting
  87073: c("saturn", "venus"),     // Iota1 Scorpii, joints of the tail
  82514: c("saturn", "venus"),     // Xamidimura, joints of the tail
  25985: s("saturn", "mercury"),   // Arneb (Lepus)
  25606: c("saturn", "mercury"),   // Nihal
  59803: s("mars", "saturn"),      // Gienah (Corvus)
  61359: c("mars", "saturn"),      // Kraz
  60965: s("mars", "saturn"),      // Algorab
  93506: s("jupiter", "mercury"),  // Ascella, the Archer's armpit
  89931: c("jupiter", "mars"),     // Kaus Media, the bow
  90496: c("jupiter", "mars"),     // Kaus Borealis, the bow
  94141: c("mars"),                // Albaldah, the face (Sun and Mars)
  88635: c("mars"),                // Alnasl, the arrow point (Mars and Moon)
  74785: s("jupiter", "mercury"),  // Zubeneschamali
  72622: s("saturn", "mars"),      // Zubenelgenubi
  77070: s("saturn", "mars"),      // Unukalhai (Serpens)
  8903: s("mars", "saturn"),       // Sheratan
  28380: c("mars", "mercury"),     // Mahasim (Auriga)
  23015: c("mars", "mercury"),     // Hassaleh
  6686: c("saturn", "venus"),      // Ruchbah (Cassiopeia)
  67927: c("mercury", "saturn"),   // Muphrid (Bootes)
  73273: c("saturn", "mars"),      // Beta Lupi
  76297: c("saturn", "mars"),      // Gamma Lupi
  52727: c("saturn", "jupiter"),   // Mu Velorum (Argo)
  35264: c("saturn", "jupiter"),   // Pi Puppis
  52419: c("saturn", "jupiter"),   // Theta Carinae
  39757: c("saturn", "jupiter"),   // Tureis
  48002: c("saturn", "jupiter"),   // Upsilon Carinae
  32768: c("saturn", "jupiter"),   // Tau Puppis
  85258: c("venus", "mercury"),    // Beta Arae (the Altar)
  85792: c("venus", "mercury"),    // Alpha Arae
  97278: c("mars", "jupiter"),     // Tarazed (Aquila)
  93747: c("mars", "jupiter"),     // Okab
  80331: c("saturn", "mars"),      // Athebyne (Draco)
  85670: s("saturn", "mars"),      // Rastaban
  61941: s("mercury", "venus"),    // Porrima
  63608: s("saturn", "mercury"),   // Vindemiatrix
  26241: c("jupiter", "saturn"),   // Hatysa, Orion's sword
  23875: s("saturn"),              // Cursa (Eridanus)
  13847: s("jupiter"),             // Acamar
  18543: c("saturn"),              // Zaurak
  80816: c("mercury"),             // Kornephoros (Hercules)
  84345: s("mercury"),             // Rasalgethi
  81693: c("mercury"),             // Zeta Herculis
  18246: c("jupiter", "saturn"),   // Zeta Persei
  18532: c("jupiter", "saturn"),   // Epsilon Persei
  14328: c("jupiter", "saturn"),   // Gamma Persei
  17702: s("mars"),                // Alcyone, the Pleiades (Moon and Mars)
  26451: s("mars"),                // Tianguan, tip of the Bull's southern horn
  107556: s("saturn", "jupiter"),  // Deneb Algedi
  97165: c("venus", "mercury"),    // Fawaris (Cygnus)
  30343: s("mercury", "venus"),    // Tejat, the Twins' feet
  36188: s("mercury", "mars"),     // Gomeisa
  106278: s("saturn", "mercury"),  // Sadalsuud
  109074: s("saturn", "mercury"),  // Sadalmelik
  1067: s("mars", "mercury"),      // Algenib (Pegasus)
  112158: c("mars", "mercury"),    // Matar
  64962: c("saturn", "venus"),     // Gamma Hydrae
  10064: c("mercury"),             // Beta Trianguli
  54539: c("mars"),                // Psi Ursae Majoris
  75097: s("saturn", "venus"),     // Pherkad
  // Fainter stars with a recorded nature (coverage.ts RECORDED_FAINT_STAR_IDS), added with rules v6.
  8832: s("mars", "saturn"),       // Mesarthim, the Ram's horn
  14838: c("venus"),               // Botein, the Ram's tail
  20205: s("saturn", "mercury"),   // Prima Hyadum
  20889: c("saturn", "mercury"),   // Ain, in the Hyades
  29655: s("mercury", "venus"),    // Propus, the Twins' feet
  32246: s("saturn"),              // Mebsuta
  35550: s("saturn"),              // Wasat
  40526: c("mars"),                // Tarf
  42806: s("mars"),                // Asellus Borealis (Mars and Sun)
  42911: s("mars"),                // Asellus Australis (Mars and Sun)
  44066: s("saturn", "mercury"),   // Acubens, the Crab's claw
  48455: s("saturn", "mars"),      // Rasalas, the Lion's head
  49583: s("mercury", "saturn"),   // Al Jabhah
  50335: s("saturn", "mercury"),   // Adhafera
  54879: s("saturn", "venus"),     // Chertan
  57757: s("mercury", "mars"),     // Zavijava
  60129: s("mercury", "venus"),    // Zaniah
  69701: s("mercury", "mars"),     // Syrma
  69974: s("mercury", "mars"),     // Khambalia
  76333: s("saturn", "mars"),      // Zubenelhakrabi
  79882: s("saturn", "venus"),     // Yed Posterior
  88048: s("saturn", "venus"),     // Sinistra
  89341: s("jupiter", "mars"),     // Polis
  93683: s("mars"),                // Manubrium (Sun and Mars)
  95241: c("jupiter", "saturn"),   // Arkab Prior, the Archer's leg
  95347: c("jupiter", "saturn"),   // Rukbat, the Archer's knee
  98066: s("venus", "saturn"),     // Terebellum
  100064: s("venus", "mars"),      // Algedi, the Goat's horn
  100345: s("saturn", "venus"),    // Dabih
  100881: s("saturn", "venus"),    // Oculus
  101027: s("saturn", "venus"),    // Bos
  104019: s("mars", "mercury"),    // Armus
  104139: s("saturn", "jupiter"),  // Dorsum
  106723: s("saturn", "jupiter"),  // Castra
  106985: s("saturn", "jupiter"),  // Nashira
  102618: s("saturn", "mercury"),  // Albali
  110003: s("saturn", "mercury"),  // Ancha
  110395: s("saturn", "mercury"),  // Sadachbia
  111710: s("saturn", "mercury"),  // Situla
  113136: s("saturn", "jupiter"),  // Skat
  7097: s("saturn", "jupiter"),    // Alpherg
  9487: s("mars", "mercury"),      // Alrescha, the knot
  8645: s("saturn"),               // Baten Kaitos
  12706: c("saturn"),              // Kaffaljidhma
  59774: s("mars"),                // Megrez
  65477: c("mars"),                // Alcor
  68756: s("saturn", "mars"),      // Thuban
  71075: s("mercury", "saturn"),   // Seginus
  73555: s("mercury", "saturn"),   // Nekkar
  74666: s("mercury", "saturn"),   // Princeps
  75411: s("mercury", "saturn"),   // Alkalurops
  84379: c("mercury"),             // Sarin
  85693: c("mercury"),             // Maasym
  92420: s("venus", "mercury"),    // Sheliak
  93194: s("venus", "mercury"),    // Sulafat
  95947: s("venus", "mercury"),    // Albireo
  101769: c("saturn", "mars"),     // Rotanev (Delphinus)
  101958: c("saturn", "mars"),     // Sualocin
  8796: s("mercury"),              // Mothallah
  23453: s("mars", "mercury"),     // Saclateni, one of the Kids
  23767: s("mars", "mercury"),     // Haedus, one of the Kids
  26207: c("jupiter", "saturn"),   // Meissa, Orion's head
  30122: c("venus"),               // Furud
  34045: c("venus"),               // Muliphein
  53740: s("venus", "mercury"),    // Alkes, the Cup
  55282: s("venus", "mercury"),    // Labrum
  59199: s("mars", "saturn"),      // Alchiba
  59316: s("mars", "saturn"),      // Minkar
  106032: s("saturn", "jupiter"),  // Alfirk
  116727: c("saturn", "jupiter"),  // Errai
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

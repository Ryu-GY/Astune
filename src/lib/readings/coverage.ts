// All 177 catalog entries at this magnitude have an explicit HIP-keyed portrait.
export const DEFAULT_READING_MAX_MAGNITUDE = 3.0;

/**
 * Stars fainter than the default that traditional fixed-star astrology still names and describes (Ptolemy's
 * Tetrabiblos I.9 as restated by Robson, 1923). They join the candidates whenever the requested magnitude reaches the
 * default, so a lower limit still means "only brighter stars" and a higher one keeps them.
 */
export const RECORDED_FAINT_STAR_IDS: readonly number[] = [
  8832, 14838, 20205, 20889, 29655, 32246, 35550, 40526, 42806, 42911, 44066, 48455, 49583, 50335, 54879, 57757,
  60129, 69701, 69974, 76333, 79882, 88048, 89341, 93683, 95241, 95347, 98066, 100064, 100345, 100881, 101027,
  104019, 104139, 106723, 106985, 102618, 110003, 110395, 111710, 113136, 7097, 9487, 8645, 12706, 59774, 65477,
  68756, 71075, 73555, 74666, 75411, 84379, 85693, 92420, 93194, 95947, 101769, 101958, 8796, 23453, 23767, 26207,
  30122, 34045, 53740, 55282, 59199, 59316, 106032, 116727,
];

/** Fainter recorded stars to add for a requested magnitude limit. */
export function recordedFaintStars(maxMagnitude: number): readonly number[] {
  return maxMagnitude >= DEFAULT_READING_MAX_MAGNITUDE ? RECORDED_FAINT_STAR_IDS : [];
}

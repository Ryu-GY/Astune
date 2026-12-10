/**
 * A share link carries only what the card shows: the star and its four scores. No name, birth date or place,
 * so a shared link never exposes the person's birth data. Format: `{hipId}-{personality}-{love}-{career}-{money}`,
 * with a trailing `-u` when the birth time was unknown (the star is then a noon reference star).
 */
export const SHARE_DIMENSIONS = ["personality", "love", "career", "money"] as const;
export type ShareDimension = (typeof SHARE_DIMENSIONS)[number];
export type ShareCode = { hipId: number; scores: Record<ShareDimension, number>; timeUnknown: boolean };

export function encodeShareCode(code: ShareCode): string {
  return [code.hipId, ...SHARE_DIMENSIONS.map(d => code.scores[d]), ...(code.timeUnknown ? ["u"] : [])].join("-");
}

export function decodeShareCode(value: string): ShareCode | null {
  const match = /^(\d{1,7})-(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d{1,3})(-u)?$/.exec(value);
  if (!match) return null;
  const numbers = match.slice(2, 6).map(Number);
  if (numbers.some(n => n > 100)) return null;
  const scores = Object.fromEntries(SHARE_DIMENSIONS.map((d, i) => [d, numbers[i]])) as Record<ShareDimension, number>;
  return { hipId: Number(match[1]), scores, timeUnknown: Boolean(match[6]) };
}

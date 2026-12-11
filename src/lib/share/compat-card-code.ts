import type { Relation } from "@/lib/compatibility/rules";

/** `{hipA}-{hipB}-{relation}`: the two stars and the relation shown, nothing about the people. */
export function encodeCompatCode(a: number, b: number, relation: Relation) {
  return `${a}-${b}-${relation}`;
}

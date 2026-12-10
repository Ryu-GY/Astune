import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeShareCode, encodeShareCode } from "../src/lib/share/share-code";
import { shareCardFromCode } from "../src/lib/share/share-card";

test("share codes round-trip and carry no birth data", () => {
  const code = encodeShareCode({ hipId: 24608, scores: { personality: 80, love: 49, career: 98, money: 57 }, timeUnknown: false });
  assert.equal(code, "24608-80-49-98-57");
  assert.deepEqual(decodeShareCode(code), { hipId: 24608, scores: { personality: 80, love: 49, career: 98, money: 57 }, timeUnknown: false });
  assert.equal(decodeShareCode("24608-80-49-98-57-u")?.timeUnknown, true);
});

test("malformed or out-of-range share codes are rejected", () => {
  for (const bad of ["", "abc", "24608-80-49-98", "24608-80-49-98-101", "24608-80-49-98-57-x", "../etc", "24608-80-49-98-57%00"]) {
    assert.equal(decodeShareCode(bad), null, bad);
  }
  assert.equal(shareCardFromCode("1-50-50-50-50"), null, "unknown star");
});

test("share card resolves the star, Korean constellation and grades", () => {
  const card = shareCardFromCode("24608-80-49-98-57");
  assert.ok(card);
  assert.equal(card.starName, "Capella");
  assert.equal(card.constellationKo, "마차부자리");
  assert.deepEqual(card.scores.map(s => `${s.label}${s.score}${s.grade}`), ["성향80A", "연애49D", "일98S", "재물57D"]);
  assert.ok(card.keywords.length > 0 && card.keywords.length <= 3);
});

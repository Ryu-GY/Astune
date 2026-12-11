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

test("a compatibility share code names only two stars and a relation, and the card follows from them", async () => {
  const { compatCardFromCode, encodeCompatCode } = await import("../src/lib/share/compat-card");
  const code = encodeCompatCode(65474, 21421, "love");
  assert.equal(code, "65474-21421-love");
  const card = compatCardFromCode(code)!;
  assert.deepEqual(card.stars.map(s => s.name), ["Spica", "Aldebaran"]);
  assert.equal(card.label, "연애");
  assert.equal(card.scores.length, 4);
  assert.equal(card.score, card.scores.find(s => s.relation === "love")!.score);
  assert.match(card.paragraphs[0], /^한 사람의 별은 Spica, 다른 사람의 별은 Aldebaran입니다/);
  for (const bad of ["65474-21421-enemy", "65474-1-love", "65474-love", "x-21421-love", "65474-21421-love-1"]) assert.equal(compatCardFromCode(bad), null, bad);
});

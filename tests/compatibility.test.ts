import { test } from "node:test";
import assert from "node:assert/strict";
import { analysePair, planetBond, RELATIONS } from "../src/lib/compatibility/rules";
import { compareCompatibility } from "../src/server/services/compatibility-service";
import { STAR_NATURES } from "../src/lib/readings/star-natures";
import type { AstroResult } from "../src/lib/readings/types";

test("planetary friendships follow Lilly's table and are symmetric", () => {
  assert.equal(planetBond("mars", "venus"), "friend");
  assert.equal(planetBond("venus", "saturn"), "enemy");
  assert.equal(planetBond("saturn", "mars"), "enemy");
  assert.equal(planetBond("jupiter", "mars"), "enemy");
  assert.equal(planetBond("mercury", "mars"), "enemy");
  assert.equal(planetBond("jupiter", "saturn"), "friend");
  assert.equal(planetBond("venus", "venus"), "kin");
  const planets = ["jupiter", "venus", "mercury", "mars", "saturn"] as const;
  for (const a of planets) for (const b of planets) assert.equal(planetBond(a, b), planetBond(b, a));
});

test("friendly natures score higher than hostile ones, and scores spread widely", () => {
  const spica = 65474, aldebaran = 21421, diphda = 3419; // venus+mars, mars, saturn
  assert.equal(STAR_NATURES[aldebaran].planets[0], "mars");
  const hostile = analysePair({ hipId: aldebaran }, { hipId: diphda });
  const friendly = analysePair({ hipId: spica }, { hipId: aldebaran });
  assert.equal(hostile.level, "hard");
  for (const relation of RELATIONS) assert.ok(friendly.scores[relation].score > hostile.scores[relation].score + 15, relation);
  const ids = Object.keys(STAR_NATURES).map(Number);
  const scores = ids.flatMap(a => ids.map(b => analysePair({ hipId: a }, { hipId: b }).scores.love.score));
  assert.ok(Math.max(...scores) >= 90 && Math.min(...scores) <= 45);
  assert.deepEqual(analysePair({ hipId: aldebaran }, { hipId: diphda }).scores, analysePair({ hipId: diphda }, { hipId: aldebaran }).scores);
});

test("compatibility service reads both people and writes text for every relation", async () => {
  const stars: Record<string, [number, string, string]> = { "1995": [24608, "Capella", "Aur"], "1998": [91262, "Vega", "Lyr"] };
  const calculate = async (input: { birthAtLocal: string }) => {
    const [id, name, code] = stars[input.birthAtLocal.slice(0, 4)];
    return { astro: { selectedStar: { id, displayName: name, magnitude: 0.1 }, selectedConstellation: { code, nameKo: code },
      metrics: { altitudeDeg: 80, azimuthDeg: 0, zenithDistanceDeg: 10 } } as AstroResult, astronomyMeta: {} as never };
  };
  const person = (year: string, name?: string) => ({ birthAtLocal: `${year}-05-05T15:00:00`, timezone: "Asia/Seoul",
    latitude: 37.5665, longitude: 126.978, ...(name ? { name } : {}) });
  const result = await compareCompatibility({ relation: "friend", people: [person("1995", "민지"), person("1998")] }, calculate as never);
  assert.equal(result.relation, "friend");
  assert.deepEqual(result.people.map(p => [p.label, p.star.name, p.star.constellationKo]), [["민지", "Capella", "마차부자리"], ["상대", "Vega", "거문고자리"]]);
  for (const relation of RELATIONS) {
    const r = result.results[relation];
    assert.equal(r.paragraphs.length, 3);
    assert.match(r.paragraphs[0], /민지의 별은 Capella, 상대의 별은 Vega입니다/);
    assert.ok(!r.paragraphs[0].includes("전통"));
    assert.match(r.paragraphs[0], /화성과 금성을 서로 돕는 친구 행성/);
    assert.ok(!r.paragraphs.join("").includes("undefined"));
  }
  await assert.rejects(compareCompatibility({ relation: "enemy", people: [person("1995"), person("1998")] }, calculate as never));
  await assert.rejects(compareCompatibility({ people: [person("1995")] }, calculate as never));
});

test("group compatibility reads every pair, averages them and names the warmest and hardest pair", async () => {
  const stars: Record<string, [number, string, string]> = {
    "1990": [65474, "Spica", "Vir"], "1991": [21421, "Aldebaran", "Tau"], "1992": [3419, "Diphda", "Cet"], "1993": [24608, "Capella", "Aur"],
  };
  const calculate = async (input: { birthAtLocal: string }) => {
    const [id, name, code] = stars[input.birthAtLocal.slice(0, 4)];
    return { astro: { selectedStar: { id, displayName: name, magnitude: 1 }, selectedConstellation: { code, nameKo: code },
      metrics: { altitudeDeg: 80, azimuthDeg: 0, zenithDistanceDeg: 10 } } as AstroResult, astronomyMeta: {} as never };
  };
  const person = (year: string, name?: string) => ({ birthAtLocal: `${year}-05-05T15:00:00`, timezone: "Asia/Seoul",
    latitude: 37.5665, longitude: 126.978, ...(name ? { name } : {}) });
  const result = await compareCompatibility({ relation: "love", people: [person("1990"), person("1991", "준"), person("1992", "준"), person("1993")] }, calculate as never);
  assert.deepEqual(result.people.map(p => p.label), ["나", "준", "준 (2)", "4번째 사람"]);
  assert.equal(result.pairs.length, 6);
  for (const relation of RELATIONS) {
    const scores = result.pairs.map(pair => pair.results[relation].score);
    const group = result.group[relation];
    assert.equal(group.average, Math.round(scores.reduce((a, b) => a + b, 0) / scores.length));
    assert.equal(result.pairs[group.best].results[relation].score, Math.max(...scores));
    assert.equal(result.pairs[group.hardest].results[relation].score, Math.min(...scores));
  }
  // Aldebaran (Mars) and Diphda (Saturn) are the enemy pair.
  const hardest = result.pairs[result.group.love.hardest];
  assert.deepEqual([hardest.a, hardest.b], [1, 2]);
  assert.match(hardest.results.love.paragraphs[0], /준의 별은 Aldebaran, 준 \(2\)의 별은 Diphda입니다/);
  const people7 = Array.from({ length: 7 }, () => person("1990"));
  await assert.rejects(compareCompatibility({ people: people7 }, calculate as never));
});

test("an input or calculation error names the person it concerns by index", async () => {
  const { AppError } = await import("../src/lib/errors/app-error");
  const { publicError } = await import("../src/lib/errors/error-policy");
  const calculate = async (input: { birthAtLocal: string }) => {
    if (input.birthAtLocal.startsWith("2020")) throw new AppError("ambiguous", { statusCode: 422, code: "LOCAL_TIME_AMBIGUOUS", details: { availableFolds: [0, 1] } });
    return { astro: { selectedStar: { id: 24608, displayName: "Capella", magnitude: 0.1 }, selectedConstellation: { code: "Aur", nameKo: "Aur" },
      metrics: { altitudeDeg: 80, azimuthDeg: 0, zenithDistanceDeg: 10 } } as AstroResult, astronomyMeta: {} as never };
  };
  const person = (at: string) => ({ birthAtLocal: at, timezone: "America/New_York", latitude: 40.7, longitude: -74, locationName: "NY" });
  await assert.rejects(compareCompatibility({ people: [person("1995-05-05T15:00:00"), person("1990-01-01T09:00:00"), person("2020-11-01T01:30:00")] }, calculate as never),
    (error: InstanceType<typeof AppError>) => {
      assert.equal(error.code, "LOCAL_TIME_AMBIGUOUS");
      assert.deepEqual(publicError(error.code, error.details).error.details, { availableFolds: [0, 1], person: 2 });
      return true;
    });
  await assert.rejects(compareCompatibility({ people: [person("1995-05-05T15:00:00"), person("2999-01-01T09:00:00")] }, calculate as never),
    (error: InstanceType<typeof AppError>) => error.code === "BIRTH_DATE_IN_FUTURE" && (error.details as { person: number }).person === 1);
});

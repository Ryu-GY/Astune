import { test } from "node:test";
import assert from "node:assert/strict";
import { createDailyHoroscope, horoscopeStars } from "../src/lib/horoscope/daily";
import { dayBond, WEEKDAY_RULER } from "../src/lib/horoscope/day-rulers";
import { POST } from "../src/app/api/v1/horoscopes/daily/route";

// 2026-10-13 is a Tuesday (Mars) in Korea; 2026-10-14 a Wednesday (Mercury).
const TUE = new Date("2026-10-13T00:00:00Z");

test("each weekday is ruled by its traditional planet, as the Korean weekday names keep", () => {
  assert.deepEqual(Object.values(WEEKDAY_RULER), ["moon", "mars", "mercury", "jupiter", "venus", "saturn", "sun"]);
  assert.equal(dayBond("mars", "mars"), "kin");
  assert.equal(dayBond("venus", "mars"), "friend");
  assert.equal(dayBond("saturn", "mars"), "enemy");
  assert.equal(dayBond("saturn", "sun"), "enemy");
  assert.equal(dayBond("mars", "moon"), "enemy");
  assert.equal(dayBond("jupiter", "moon"), "friend");
  assert.equal(dayBond(undefined, "sun"), "neutral");
});

test("the daily reading follows the star's planet and the day's ruler", () => {
  const capella = createDailyHoroscope({ starId: 24608 }, TUE); // Mars and Mercury
  assert.equal(capella.ruler.weekday, "화요일");
  assert.equal(capella.bond, "kin");
  assert.equal(capella.star.name, "Capella");
  assert.match(capella.summary, /오늘은 화요일, 화성의 날이에요/);
  assert.match(capella.summary, /Capella도 화성의 별이라/);
  assert.match(capella.summary, /조금 섞인 수성의 기운은 오늘과 살짝 어긋나/);
  assert.equal(capella.lucky.number, 5);
  const vega = createDailyHoroscope({ starId: 91262 }, TUE); // Venus
  assert.equal(vega.bond, "friend");
  const deneb = createDailyHoroscope({ starId: 102098 }, TUE); // Venus and Mercury? whatever nature, it reads
  assert.ok(deneb.summary.length > 80);
  const southern = createDailyHoroscope({ starId: 2021 }, TUE); // Beta Hydri, no traditional nature
  assert.equal(southern.bond, "neutral");
  assert.match(southern.summary, /남은 행성의 성질이 없어요/);
  for (const text of [capella.summary, vega.summary, southern.summary]) assert.doesNotMatch(text, /[가-힣](을를|를을)|열기을|조화을|마무리을/);
});

test("horoscopes are stable through a Korean day and change at Korean midnight", () => {
  const input = { starId: 24608 };
  const first = createDailyHoroscope(input, TUE);
  assert.deepEqual(first, createDailyHoroscope(input, new Date("2026-10-13T14:59:59Z")));
  const next = createDailyHoroscope(input, new Date("2026-10-13T15:00:00Z"));
  assert.equal(first.date, "2026-10-13");
  assert.equal(next.date, "2026-10-14");
  assert.equal(next.ruler.weekday, "수요일");
  assert.equal(first.refreshAt, "2026-10-14T00:00:00.000+09:00");
  assert.notEqual(first.summary, next.summary);
  assert.deepEqual(first.sections.map(section => section.id), ["love", "work", "money"]);
});

test("only stars a reading can pick are accepted", () => {
  assert.equal(horoscopeStars().length, 247);
  assert.throws(() => createDailyHoroscope({ starId: 1 }, TUE), { code: "STAR_NOT_FOUND" });
  for (const input of [{}, { starId: "24608" }, { starId: -1 }, { starId: 1.5 }, { birthDate: "1995-05-05" }, { starId: 24608, date: "2099-01-01" }]) {
    assert.throws(() => createDailyHoroscope(input, TUE));
  }
});

test("daily horoscope public API returns uncached validated results and handles malformed JSON", async () => {
  const request = (body: string) => new Request("http://localhost/api/v1/horoscopes/daily", {
    method: "POST", headers: { "Content-Type": "application/json" }, body,
  });
  const response = await POST(request(JSON.stringify({ starId: 24608 })));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  const json = await response.json();
  assert.equal(json.success, true);
  assert.equal(json.data.horoscope.star.hipId, 24608);
  assert.equal((await POST(request("{bad"))).status, 400);
  assert.equal((await POST(request(JSON.stringify({ starId: 1 })))).status, 404);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { requestStarNight } from "../src/lib/astronomy/night-client";
import { clock, compass, heightWords } from "../src/lib/astronomy/night-format";

const sample = {
  success: true, data: {
    hip_id: 32349, display_name: "Sirius", date: "2026-01-15", timezone: "Asia/Seoul", status: "visible",
    rise: "2026-01-15T18:31:12+09:00", set: "2026-01-16T05:40:00+09:00",
    highest: { time: "2026-01-16T00:10:00+09:00", altitude_deg: 36.6, azimuth_deg: 180.2 },
    dark_start: "2026-01-15T18:25:00+09:00", dark_end: "2026-01-16T06:50:00+09:00",
    best: { time: "2026-01-16T00:10:00+09:00", altitude_deg: 36.6, azimuth_deg: 180.2 },
    good_window: { start: "2026-01-15T20:00:00+09:00", end: "2026-01-16T04:10:00+09:00" },
    series: { start: "2026-01-15T12:00:00+09:00", step_minutes: 10, star_altitudes: [-10, 20], sun_altitudes: [30, -20] },
  },
};

test("the night client sends the star and place, and maps the answer", async () => {
  let sent: Record<string, unknown> = {};
  const fetcher = (async (_url: URL, init: RequestInit) => {
    sent = JSON.parse(String(init.body));
    return new Response(JSON.stringify(sample), { status: 200 });
  }) as unknown as typeof fetch;
  const night = await requestStarNight({ starId: 32349, latitude: 37.5, longitude: 127, timezone: "Asia/Seoul" }, fetcher);
  assert.deepEqual(sent, { hip_id: 32349, latitude: 37.5, longitude: 127, timezone: "Asia/Seoul" });
  assert.equal(night.status, "visible");
  assert.equal(night.best?.altitudeDeg, 36.6);
  assert.equal(night.series.star.length, 2);
});

test("unknown stars and bad input are refused before the calculation server is called", async () => {
  const fetcher = (async () => { throw new Error("should not be called"); }) as unknown as typeof fetch;
  await assert.rejects(requestStarNight({ starId: 1, latitude: 0, longitude: 0, timezone: "UTC" }, fetcher), { code: "STAR_NOT_FOUND" });
  await assert.rejects(requestStarNight({ starId: 32349, latitude: 91, longitude: 0, timezone: "UTC" }, fetcher));
  await assert.rejects(requestStarNight({ starId: 32349, latitude: 0, longitude: 0, timezone: "UTC", extra: 1 }, fetcher));
});

test("calculation server errors keep their public meaning", async () => {
  const fetcher = (async () => new Response(JSON.stringify({ error: { code: "EPHEMERIS_OUT_OF_RANGE", message: "x" } }), { status: 422 })) as unknown as typeof fetch;
  await assert.rejects(requestStarNight({ starId: 32349, latitude: 0, longitude: 0, timezone: "UTC" }, fetcher), { code: "EPHEMERIS_OUT_OF_RANGE" });
});

test("times, directions and heights read naturally", () => {
  assert.equal(clock("2026-01-16T00:10:23.5+09:00"), "00:10");
  assert.equal(clock(null), "—");
  assert.equal(compass(0), "북"); assert.equal(compass(359), "북"); assert.equal(compass(180.2), "남"); assert.equal(compass(247), "서남서");
  assert.equal(heightWords(80), "거의 머리 바로 위");
  assert.equal(heightWords(5), "지평선 바로 위");
});

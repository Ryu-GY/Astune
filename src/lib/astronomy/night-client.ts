import { z } from "zod";
import { AppError } from "@/lib/errors/app-error";
import { publicError, errorPolicy } from "@/lib/errors/error-policy";
import { starEntries } from "@/lib/stars/encyclopedia";
import { astronomyTransport } from "./transport";

export const starNightInputSchema = z.object({
  starId: z.number().int().positive(),
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
  timezone: z.string().trim().min(1).max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).strict();

const point = z.object({ time: z.string(), altitude_deg: z.number(), azimuth_deg: z.number() });
const responseSchema = z.object({ success: z.literal(true), data: z.object({
  hip_id: z.number(), display_name: z.string(), date: z.string(), timezone: z.string(),
  status: z.enum(["visible", "always_up", "never_up", "no_darkness", "daytime_only"]),
  rise: z.string().nullable(), set: z.string().nullable(), highest: point,
  dark_start: z.string().nullable(), dark_end: z.string().nullable(), best: point.nullable(),
  good_window: z.object({ start: z.string(), end: z.string() }).nullable(),
  series: z.object({ start: z.string(), step_minutes: z.number(), star_altitudes: z.array(z.number()), sun_altitudes: z.array(z.number()) }),
}) });
const errorSchema = z.object({ error: z.object({ code: z.string(), details: z.unknown().optional() }) });

type Point = { time: string; altitudeDeg: number; azimuthDeg: number };
export type StarNight = {
  starId: number; starName: string; date: string; timezone: string;
  status: "visible" | "always_up" | "never_up" | "no_darkness" | "daytime_only";
  rise: string | null; set: string | null; highest: Point; darkStart: string | null; darkEnd: string | null;
  best: Point | null; goodWindow: { start: string; end: string } | null;
  series: { start: string; stepMinutes: number; star: number[]; sun: number[] };
};
const toPoint = (p: z.infer<typeof point>): Point => ({ time: p.time, altitudeDeg: p.altitude_deg, azimuthDeg: p.azimuth_deg });

/** Ask the calculation server when a reading's star is up, and when it is dark enough to see it, tonight. */
export async function requestStarNight(input: unknown, fetcher: typeof fetch = fetch): Promise<StarNight> {
  const body = starNightInputSchema.parse(input);
  if (!starEntries().some(star => star.hipId === body.starId)) {
    throw new AppError("별 도감에 있는 별만 볼 수 있어요.", { code: "STAR_NOT_FOUND", statusCode: 404 });
  }
  const { origin, ...transport } = astronomyTransport(20000);
  let response: Response;
  try {
    response = await fetcher(new URL("/api/v1/stars/night", origin), {
      method: "POST", cache: "no-store", ...transport,
      body: JSON.stringify({ hip_id: body.starId, latitude: body.latitude, longitude: body.longitude, timezone: body.timezone, ...(body.date ? { date: body.date } : {}) }),
    });
  } catch {
    throw new AppError("천문 계산 서버에 연결할 수 없습니다.", { statusCode: 503, code: "ASTRO_SERVICE_UNAVAILABLE" });
  }
  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new AppError("천문 계산 서비스를 사용할 수 없습니다.", { statusCode: 503, code: "ASTRO_SERVICE_UNAVAILABLE" });
    const error = errorSchema.safeParse(json);
    const result = publicError(error.success && errorPolicy(error.data.error.code) ? error.data.error.code : "ASTRO_INVALID_RESPONSE");
    throw new AppError(result.error.message, { statusCode: result.status, code: result.error.code });
  }
  const parsed = responseSchema.safeParse(json);
  if (!parsed.success) throw new AppError("천문 계산 결과를 읽을 수 없습니다.", { statusCode: 502, code: "ASTRO_INVALID_RESPONSE" });
  const d = parsed.data.data;
  return {
    starId: d.hip_id, starName: d.display_name, date: d.date, timezone: d.timezone, status: d.status,
    rise: d.rise, set: d.set, highest: toPoint(d.highest), darkStart: d.dark_start, darkEnd: d.dark_end,
    best: d.best ? toPoint(d.best) : null, goodWindow: d.good_window,
    series: { start: d.series.start, stepMinutes: d.series.step_minutes, star: d.series.star_altitudes, sun: d.series.sun_altitudes },
  };
}

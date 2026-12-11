/** Local wall-clock HH:MM from an ISO time the calculation server already gave in the observer's zone. */
export function clock(iso: string | null): string {
  return iso ? iso.slice(11, 16) : "—";
}

const DIRECTIONS = ["북", "북북동", "북동", "동북동", "동", "동남동", "남동", "남남동", "남", "남남서", "남서", "서남서", "서", "서북서", "북서", "북북서"];
/** Azimuth in degrees (0 = north, clockwise) as one of sixteen Korean compass points. */
export function compass(azimuthDeg: number): string {
  return DIRECTIONS[Math.round((((azimuthDeg % 360) + 360) % 360) / 22.5) % 16];
}

/** How high a star stands, in words a person can use without a protractor. */
export function heightWords(altitudeDeg: number): string {
  if (altitudeDeg >= 70) return "거의 머리 바로 위";
  if (altitudeDeg >= 45) return "고개를 한껏 젖힌 높이";
  if (altitudeDeg >= 25) return "주먹 세 개쯤 위로 올린 높이";
  if (altitudeDeg >= 10) return "지평선에서 주먹 하나 반쯤 위";
  return "지평선 바로 위";
}

export function stellariumAt(hipId: number, iso: string, latitude: number, longitude: number): string {
  const url = new URL(`/skysource/HIP${hipId}`, "https://stellarium-web.org");
  url.searchParams.set("date", new Date(iso).toISOString());
  url.searchParams.set("lat", String(latitude));
  url.searchParams.set("lng", String(longitude));
  url.searchParams.set("fov", "90");
  return url.toString();
}

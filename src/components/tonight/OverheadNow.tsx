"use client";

import { useState } from "react";
import Link from "next/link";
import { apiClient, ApiClientError, postJson } from "@/lib/utils/api-client";
import type { BirthLocation } from "@/components/forms/CitySearch";
import type { ReadingPreviewResponse, ZenithStar } from "@/types/reading";
import { compass } from "@/lib/astronomy/night-format";
import styles from "./Tonight.module.css";

/** The place's wall-clock time now, as the reading form would take a birth moment. */
function localNow(timezone: string) {
  const parts = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(new Date());
  return parts.replace(" ", "T");
}

/** The same calculation as "나의 별 찾기", for this very moment: which star is closest to straight up right now. */
export function OverheadNow({ place }: { place: BirthLocation | null }) {
  const [star, setStar] = useState<(ZenithStar & { at: string }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function look() {
    if (!place) return;
    setLoading(true); setError(""); setStar(null);
    const at = localNow(place.timezone);
    try {
      const data = await apiClient<ReadingPreviewResponse>("/api/v1/readings/preview", postJson({
        birthAtLocal: at, birthTimeUnknown: false, locationName: place.locationName,
        timezone: place.timezone, latitude: place.latitude, longitude: place.longitude,
      }));
      setStar({ ...data.zenithStar, at });
    } catch (caught) {
      setError(caught instanceof ApiClientError ? caught.message : "지금 하늘을 계산하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally { setLoading(false); }
  }
  return (
    <section className={styles.now} aria-live="polite">
      <div>
        <p className="eyebrow">RIGHT ABOVE YOU</p>
        <h2>지금 이 순간, 내 머리 위의 별</h2>
        <p className={styles.note}>나의 별을 찾을 때와 같은 계산으로, 지금 {place ? place.locationName : "있는 곳"}에서 하늘 꼭대기에 가장 가까운 별을 찾아요.</p>
      </div>
      <button type="button" className="button secondary" onClick={look} disabled={!place || loading}>
        {loading ? "지금 하늘을 계산하는 중…" : place ? "지금 머리 위 별 찾기" : "먼저 있는 곳을 고르세요"}
      </button>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {star ? <div className={styles.nowResult}>
        <p>{star.at.slice(11, 16)} 지금, 머리 위에 가장 가까운 별은</p>
        <strong>{star.name}</strong>
        <p>{star.constellationName} · {compass(star.azimuthDeg)}쪽 {Math.round(star.altitudeDeg)}° 높이{star.altitudeDeg >= 80 ? ", 거의 바로 위" : ""}</p>
        <p className={styles.note}>해가 떠 있는 동안에는 보이지 않지만, 별은 그 자리에 있어요.</p>
        <Link className="button secondary" href={`/stars/${star.hipId}`}>{star.name} 이야기 읽기</Link>
      </div> : null}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiClient, ApiClientError, postJson } from "@/lib/utils/api-client";
import { recallMyStar, rememberMyStar } from "@/lib/horoscope/my-star";
import { CitySearch, type BirthLocation } from "@/components/forms/CitySearch";
import { clock, compass, heightWords, stellariumAt } from "@/lib/astronomy/night-format";
import type { StarNight } from "@/lib/astronomy/night-client";
import { NightChart } from "./NightChart";
import { OverheadNow } from "./OverheadNow";
import styles from "./Tonight.module.css";

type StarOption = { hipId: number; name: string; constellationKo: string };
const PLACE_KEY = "astune.tonightPlace";

function recallPlace(): BirthLocation | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(PLACE_KEY) ?? "null");
    return value && Number.isFinite(value.latitude) && Number.isFinite(value.longitude) && typeof value.timezone === "string" ? value : null;
  } catch { return null; }
}
function rememberPlace(place: BirthLocation) {
  try { window.localStorage.setItem(PLACE_KEY, JSON.stringify(place)); } catch { /* storage may be blocked */ }
}

export function TonightView({ stars, initialStar }: { stars: StarOption[]; initialStar: number | null }) {
  const [starId, setStarId] = useState<number | null>(null);
  const [place, setPlace] = useState<BirthLocation | null>(null);
  const [placeRevision, setPlaceRevision] = useState(0);
  const [night, setNight] = useState<StarNight | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const known = useCallback((id: number | null) => !!id && stars.some(star => star.hipId === id), [stars]);

  const look = useCallback(async (id: number, where: BirthLocation) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true); setError(""); setNight(null);
    try {
      const data = await apiClient<{ night: StarNight }>("/api/v1/stars/night", {
        ...postJson({ starId: id, latitude: where.latitude, longitude: where.longitude, timezone: where.timezone }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(40000)]),
      });
      if (controller.signal.aborted) return;
      setNight(data.night); rememberMyStar(id); rememberPlace(where);
    } catch (caught) {
      if (!controller.signal.aborted) setError(caught instanceof ApiClientError ? caught.message : "밤하늘을 계산하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      if (pending.current === controller) { pending.current = null; setLoading(false); }
    }
  }, []);

  // Open on the star a link names or this browser last used, and on the last place it looked from.
  useEffect(() => {
    const id = known(initialStar) ? initialStar : recallMyStar();
    const where = recallPlace();
    if (known(id)) setStarId(id);
    if (where) { setPlace(where); setPlaceRevision(n => n + 1); }
    if (known(id) && where) void look(id!, where);
    return () => { pending.current?.abort(); pending.current = null; };
  }, [initialStar, known, look]);

  const star = stars.find(item => item.hipId === starId);
  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <p className="eyebrow">TONIGHT&apos;S SKY</p>
        <h1>오늘 밤, 나의 별 보러 가기</h1>
        <p>언제, 어느 쪽 하늘을, 얼마나 올려다보면 되는지 알려 드릴게요.</p>
      </header>
      <div className={styles.workspace}>
        <form className={styles.inputPanel} onSubmit={event => { event.preventDefault(); if (starId && place) void look(starId, place); }}>
          <label className={styles.field}>
            <span>보러 갈 별</span>
            <select className="select" value={starId ?? ""} onChange={event => { setStarId(Number(event.target.value) || null); setNight(null); }} disabled={loading}>
              <option value="">별을 고르세요</option>
              {stars.map(item => <option key={item.hipId} value={item.hipId}>{item.name} · {item.constellationKo}</option>)}
            </select>
          </label>
          <p className={styles.note}>내 별을 모르면 <Link href="/readings/preview">나의 별 찾기</Link>에서 먼저 찾아보세요.</p>
          <div className={styles.field}>
            <CitySearch key={placeRevision} purpose="here" value={place} onChange={next => { setPlace(next); setNight(null); }} disabled={loading} />
          </div>
          <button className={`button ${styles.submit}`} type="submit" disabled={!starId || !place || loading}>
            {loading ? "밤하늘을 계산하는 중…" : "오늘 밤 하늘 보기"}
          </button>
          <p className={styles.note}>고른 별과 장소는 이 브라우저에만 기억해요.</p>
        </form>
        <section className={styles.resultPanel} aria-live="polite">
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          {night && place ? <NightResult night={night} place={place} constellation={star?.constellationKo ?? ""} /> : (
            !error && <div className={styles.empty}>
              <p className={styles.emptyMark} aria-hidden="true">✦</p>
              <h2>별과 장소를 고르면<br />오늘 밤 하늘을 그려 드릴게요.</h2>
            </div>
          )}
        </section>
      </div>
      <OverheadNow place={place} />
    </div>
  );
}

function NightResult({ night, place, constellation }: { night: StarNight; place: BirthLocation; constellation: string }) {
  const headline = {
    visible: "오늘 밤 볼 수 있어요",
    always_up: "밤새 지지 않고 떠 있어요",
    never_up: "이곳에서는 떠오르지 않는 별이에요",
    no_darkness: "오늘은 하늘이 충분히 어두워지지 않아요",
    daytime_only: "요즘은 낮에만 떠 있어요",
  }[night.status];
  const best = night.best;
  const advice = best ? (
    <>
      <strong>{clock(best.time)}</strong>쯤 <strong>{compass(best.azimuthDeg)}쪽</strong> 하늘,{" "}
      {heightWords(best.altitudeDeg)}({Math.round(best.altitudeDeg)}°)를 올려다보세요.
    </>
  ) : night.status === "never_up" ? (
    <>이 별은 {place.latitude >= 0 ? "남쪽" : "북쪽"} 하늘 아주 낮은 곳을 지나서, 이 위도에서는 지평선 위로 올라오지 않아요. 더 {place.latitude >= 0 ? "남쪽" : "북쪽"} 지역에 가면 만날 수 있어요.</>
  ) : night.status === "daytime_only" ? (
    <>이 별은 요즘 태양과 같은 쪽 하늘에 있어서 해가 떠 있는 동안에만 지평선 위에 있어요. 몇 달 뒤 밤하늘로 돌아와요.</>
  ) : (
    <>백야 무렵이라 별이 보일 만큼 하늘이 어두워지지 않아요.</>
  );
  return (
    <article className={styles.result}>
      <p className={styles.topline}><span>{night.date} · {place.locationName}</span><span>{constellation}</span></p>
      <h2>{night.starName}, {headline}</h2>
      <p className={styles.advice}>{advice}</p>
      {night.goodWindow ? (
        <p className={styles.window}>보기 좋은 시간 <strong>{clock(night.goodWindow.start)} – {clock(night.goodWindow.end)}</strong> (하늘이 어둡고 별이 15° 이상 떠 있는 동안)</p>
      ) : null}
      <NightChart night={night} />
      <dl className={styles.facts}>
        <div><dt>뜨는 시각</dt><dd>{night.status === "always_up" ? "지지 않음" : night.status === "never_up" ? "뜨지 않음" : clock(night.rise)}</dd></div>
        <div><dt>가장 높이</dt><dd>{night.status === "never_up" ? "지평선 위로 오르지 않음" : `${clock(night.highest.time)} · ${compass(night.highest.azimuthDeg)} ${Math.round(night.highest.altitudeDeg)}°`}</dd></div>
        <div><dt>지는 시각</dt><dd>{night.status === "always_up" ? "지지 않음" : night.status === "never_up" ? "—" : clock(night.set)}</dd></div>
        <div><dt>밤하늘이 어두운 시간</dt><dd>{night.darkStart ? `${clock(night.darkStart)} – ${clock(night.darkEnd)}` : "—"}</dd></div>
      </dl>
      <div className={styles.actions}>
        {best ? <a className="button" href={stellariumAt(night.starId, best.time, place.latitude, place.longitude)} target="_blank" rel="noopener noreferrer">그 시각 하늘 미리 보기</a> : null}
        <Link className="button secondary" href={`/stars/${night.starId}`}>{night.starName} 이야기 읽기</Link>
      </div>
      <p className={styles.note}>시각은 {night.timezone} 기준이에요. 도시 불빛이 적고 탁 트인 곳일수록 잘 보여요.</p>
    </article>
  );
}

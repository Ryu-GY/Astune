"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { apiClient, ApiClientError, postJson } from "@/lib/utils/api-client";
import { recallMyStar, rememberMyStar } from "@/lib/horoscope/my-star";
import { SavedBirthProfilePicker } from "@/components/forms/SavedBirthProfilePicker";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import type { BirthProfile } from "@/types/birth-profile";
import type { DailyHoroscope, HoroscopeStar } from "@/types/horoscope";
import type { ReadingPreviewResponse } from "@/types/reading";
import styles from "./DailyHoroscopeView.module.css";

function koreanToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function DailyHoroscopeView({ stars, initialStar }: { stars: HoroscopeStar[]; initialStar: number | null }) {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return <p className="help" role="status">오늘의 운세를 준비하고 있어요.</p>;
  return <HoroscopeExperience key={session?.user.id ?? "guest"} signedIn={!!session} stars={stars} initialStar={initialStar} />;
}

function HoroscopeExperience({ signedIn, stars, initialStar }: { signedIn: boolean; stars: HoroscopeStar[]; initialStar: number | null }) {
  const [starId, setStarId] = useState<number | null>(null);
  const [choice, setChoice] = useState("");
  const [profileLabel, setProfileLabel] = useState("");
  const [result, setResult] = useState<DailyHoroscope | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const chosen = useRef(false);
  const known = useCallback((id: number) => stars.some(star => star.hipId === id), [stars]);

  const showFortune = useCallback(async (id: number) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setStarId(id); setChoice(String(id));
    setLoading(true); setError(""); setResult(null);
    try {
      const data = await apiClient<{ horoscope: DailyHoroscope }>("/api/v1/horoscopes/daily", {
        ...postJson({ starId: id }), signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
      });
      if (controller.signal.aborted) return;
      setResult(data.horoscope); rememberMyStar(id);
    } catch (caught) {
      if (!controller.signal.aborted) setError(caught instanceof ApiClientError ? caught.message : "운세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      if (pending.current === controller) { pending.current = null; setLoading(false); }
    }
  }, []);

  // A link from a reading names the star; otherwise reopen the star this browser last used.
  useEffect(() => {
    const id = initialStar && known(initialStar) ? initialStar : recallMyStar();
    if (id && known(id)) { chosen.current = true; void showFortune(id); }
    return () => { pending.current?.abort(); pending.current = null; };
  }, [initialStar, known, showFortune]);

  // A saved birth profile gives the star by calculating the reading's representative star.
  const useProfile = useCallback(async (profile: BirthProfile, source?: "initial" | "manual") => {
    if (source === "initial" && chosen.current) return;
    chosen.current = true;
    setProfileLabel(profile.label); setLoading(true); setError(""); setResult(null);
    try {
      const reading = await apiClient<ReadingPreviewResponse>("/api/v1/readings/preview", postJson(profile.input));
      void showFortune(reading.zenithStar.hipId);
    } catch (caught) {
      setLoading(false);
      setError(caught instanceof ApiClientError ? caught.message : "저장한 출생 정보로 별을 찾지 못했어요.");
    }
  }, [showFortune]);

  useEffect(() => {
    if (!result || !starId) return;
    const refreshIfNeeded = () => {
      if (document.visibilityState === "visible" && koreanToday() !== result.date && !pending.current) void showFortune(starId);
    };
    // Refresh at Korean midnight, and after a sleeping/background tab is reopened.
    const timeout = window.setTimeout(refreshIfNeeded, Math.max(1000, Date.parse(result.refreshAt) - Date.now() + 1000));
    document.addEventListener("visibilitychange", refreshIfNeeded);
    window.addEventListener("focus", refreshIfNeeded);
    return () => { window.clearTimeout(timeout); document.removeEventListener("visibilitychange", refreshIfNeeded); window.removeEventListener("focus", refreshIfNeeded); };
  }, [result, starId, showFortune]);

  return <div className={styles.page}>
    <header className={styles.heading}>
      <p className="eyebrow">A LITTLE LIGHT FOR TODAY</p>
      <h1>오늘의 운세</h1>
      <p>나의 별과 오늘 요일의 행성으로 보는 하루.</p>
    </header>
    <div className={styles.workspace}>
      <section className={styles.inputPanel} aria-label="운세를 볼 나의 별">
        <span className={styles.sectionNumber}>01 — YOUR STAR</span>
        <h2>나의 별 고르기</h2>
        <p className={styles.intro}>별 찾기에서 만난 나의 별로 오늘의 운세를 봐요.<br />한 번 고르면 이 브라우저가 별 이름만 기억해요.</p>
        <SavedBirthProfilePicker autoSelectFirst onSelect={useProfile} disabled={loading} />
        {profileLabel ? <p className={styles.profileNote}>‘{profileLabel}’의 출생 정보로 별을 찾았어요.</p> : null}
        <form onSubmit={event => { event.preventDefault(); chosen.current = true; setProfileLabel(""); if (choice) void showFortune(Number(choice)); }} aria-busy={loading}>
          <label className="label" htmlFor="horoscope-star">나의 별</label>
          <select id="horoscope-star" className="input" required value={choice} onChange={event => setChoice(event.target.value)}>
            <option value="">별을 골라 주세요</option>
            {stars.map(star => <option key={star.hipId} value={star.hipId}>{star.name} · {star.constellationKo}</option>)}
          </select>
          <Button className={styles.submit} type="submit" busy={loading} disabled={!choice}>{loading ? "오늘의 운세를 읽는 중…" : "오늘의 운세 보기"}<Icon name="arrow" /></Button>
        </form>
        <p className={styles.profileNote}>내 별을 아직 모른다면 <Link href="/readings/preview">별 찾기</Link>에서 먼저 만나 보세요.{!signedIn ? <> <Link href="/login?next=/horoscope">로그인</Link>하면 저장한 출생 정보로 바로 볼 수 있어요.</> : null}</p>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <div className={styles.basis}><Icon name="sun" /><p>옛 점성술에서는 요일마다 그날을 다스리는 행성이 있다고 보았어요. 화요일은 화성, 수요일은 수성처럼 우리 요일 이름에도 그 흔적이 남아 있죠. 그날의 행성과 나의 별에 깃든 행성이 서로 돕는 사이인지 맞서는 사이인지로 오늘을 읽어요.</p></div>
      </section>
      <section className={styles.resultPanel} aria-label="오늘의 별 운세" aria-busy={loading}>
        {loading ? <div className={styles.empty} role="status"><Icon name="sun" /><h2>오늘의 이야기를 준비하고 있어요.</h2><p>잠시만 기다려 주세요.</p></div>
          : result ? <FortuneResult result={result} />
          : <div className={styles.empty}><span className={styles.emptyOrbit} aria-hidden="true">✦</span><p className="eyebrow">YOUR DAILY STAR</p><h2>오늘은<br />어떤 하루일까요?</h2><p>나의 별을 고르면 오늘의 행성과 함께<br />종합 · 연애 · 일 · 금전 운세를 보여드려요.</p></div>}
      </section>
    </div>
    <p className="sr-only" role="status">{result ? `${result.date} ${result.star.name}의 오늘의 운세를 불러왔어요.` : ""}</p>
    <p className={styles.disclaimer}>나의 별과 요일의 행성으로 전하는 Astune의 상징적 운세입니다. 한국 시간 자정에 새로운 이야기로 바뀝니다.</p>
  </div>;
}

function FortuneResult({ result }: { result: DailyHoroscope }) {
  const [year, month, day] = result.date.split("-");
  return <article className={styles.fortune}>
    <div className={styles.topline}><time dateTime={result.date}>{year}년 {Number(month)}월 {Number(day)}일 {result.ruler.weekday}</time><span>{result.ruler.name}의 날 · 한국 시간 기준</span></div>
    <div className={styles.sign}>
      <span className={styles.glyph} aria-hidden="true">{result.star.illustrationSrc ? <Image src={result.star.illustrationSrc} alt="" width={100} height={100} /> : "✦"}</span>
      <div><p className="eyebrow">{result.star.constellationKo}</p><h2>{result.star.name}</h2><p>{result.star.planetsKo.length ? `${result.star.planetsKo.join("·")}의 별` : "행성 기록이 없는 남쪽 하늘의 별"} <span><i aria-hidden="true">· </i>오늘은 {result.mood}</span></p></div>
    </div>
    <section className={styles.overview} aria-label="종합 운세">
      <span className={styles.keyword}>오늘의 키워드 · {result.keyword}</span>
      <h3>{result.title}</h3><p>{result.summary}</p>
    </section>
    <div className={styles.stories}>{result.sections.map(section => <section key={section.id}>
      <h3><Icon name={section.id === "love" ? "heart" : section.id === "work" ? "work" : "coins"} />{section.title}</h3><p>{section.body}</p>
    </section>)}</div>
    <aside className={styles.action}><span>오늘의 작은 실천</span><p>{result.action}</p></aside>
    <dl className={styles.lucky}>
      <div><dt>{result.ruler.name}의 색</dt><dd><span className={styles.swatch} style={{ background: result.lucky.colorHex }} aria-hidden="true" />{result.lucky.color}</dd></div>
      <div><dt>{result.ruler.name}의 숫자</dt><dd>{result.lucky.number}</dd></div>
    </dl>
  </article>;
}

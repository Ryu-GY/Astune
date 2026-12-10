"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CitySearch, type BirthLocation } from "@/components/forms/CitySearch";
import { Icon } from "@/components/ui/Icon";
import { constellationNames } from "@/lib/astronomy/constellations";
import { SLOW_SERVER_NOTICE, useSlowNotice } from "@/lib/utils/server-warmup";
import type { ApiResponse } from "@/types/api";
import type { CompatibilityResponse } from "@/server/services/compatibility-service";
import styles from "./CompatibilityView.module.css";

const RELATIONS = [
  { id: "love", label: "연애" }, { id: "friend", label: "친구" }, { id: "family", label: "가족" }, { id: "work", label: "동료" },
] as const;
type RelationId = (typeof RELATIONS)[number]["id"];

type PersonForm = { name: string; birthDate: string; birthTime: string; timeUnknown: boolean; location: BirthLocation | null };
const emptyPerson = (): PersonForm => ({ name: "", birthDate: "2000-01-01", birthTime: "12:00", timeUnknown: false, location: null });

function PersonFields({ title, value, onChange, idPrefix }: {
  title: string; value: PersonForm; onChange: (next: PersonForm) => void; idPrefix: string;
}) {
  const set = (patch: Partial<PersonForm>) => onChange({ ...value, ...patch });
  return <fieldset className={styles.person}>
    <legend>{title}</legend>
    <div><label className="label" htmlFor={`${idPrefix}-name`}>이름 <span className="optional">선택</span></label>
      <input className="input" id={`${idPrefix}-name`} maxLength={50} value={value.name} placeholder={title === "나" ? "나" : "상대"} onChange={event => set({ name: event.target.value })} /></div>
    <div className={styles.when}>
      <div><label className="label" htmlFor={`${idPrefix}-date`}>생년월일</label>
        <input className="input" id={`${idPrefix}-date`} type="date" required value={value.birthDate} onChange={event => set({ birthDate: event.target.value })} /></div>
      <div><label className="label" htmlFor={`${idPrefix}-time`}>태어난 시간</label>
        <input className="input" id={`${idPrefix}-time`} type="time" required={!value.timeUnknown} disabled={value.timeUnknown} value={value.timeUnknown ? "" : value.birthTime} onChange={event => set({ birthTime: event.target.value })} />
        <label className={styles.check}><input type="checkbox" checked={value.timeUnknown} onChange={event => set({ timeUnknown: event.target.checked })} />시간 모름</label></div>
    </div>
    <CitySearch value={value.location} onChange={location => set({ location })} />
  </fieldset>;
}

function body(person: PersonForm) {
  const time = person.birthTime.length === 5 ? person.birthTime + ":00" : person.birthTime;
  return {
    ...(person.name.trim() ? { name: person.name.trim() } : {}),
    birthAtLocal: person.timeUnknown ? person.birthDate : `${person.birthDate}T${time}`, birthTimeUnknown: person.timeUnknown,
    locationName: person.location!.locationName, timezone: person.location!.timezone,
    latitude: person.location!.latitude, longitude: person.location!.longitude,
  };
}

export function CompatibilityView() {
  const [relation, setRelation] = useState<RelationId>("love");
  const [people, setPeople] = useState<[PersonForm, PersonForm]>([emptyPerson(), emptyPerson()]);
  const [result, setResult] = useState<CompatibilityResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const slow = useSlowNotice(loading);
  const resultRef = useRef<HTMLElement>(null);
  useEffect(() => { if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [result]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!people[0].location || !people[1].location) { setError("두 사람 모두 태어난 도시를 검색해서 선택해 주세요."); return; }
    setLoading(true); setResult(null);
    try {
      const response = await fetch("/api/v1/compatibility", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relation, people: people.map(body) }) });
      const json = await response.json() as ApiResponse<CompatibilityResponse>;
      if (!response.ok || !json.success) throw new Error(response.status >= 500
        ? "별을 찾는 서비스에 잠시 연결할 수 없어요. 잠시 후 다시 시도해 주세요."
        : !json.success ? json.error.message : "궁합을 보지 못했어요. 입력한 정보를 확인해 주세요.");
      setResult(json.data);
    } catch (caught) {
      setError(caught instanceof Error && caught.message !== "Failed to fetch" ? caught.message : "연결이 잠시 끊겼어요. 잠시 후 다시 시도해 주세요.");
    } finally { setLoading(false); }
  }

  const shown = result ? result.results[relation] : null;
  return <div className={styles.page}>
    <header className={styles.intro}>
      <span className="eyebrow">STAR COMPATIBILITY</span>
      <h1>두 사람의 별,<br /><span>그 사이의 이야기</span></h1>
      <p>각자 태어난 순간 머리 위에 있던 별과, 전통 점성술의 행성 우호 관계로 보는 궁합이에요.</p>
    </header>
    <form onSubmit={submit} aria-busy={loading} className={styles.form}>
      <div className={styles.relations} role="radiogroup" aria-label="궁합 종류">
        {RELATIONS.map(item => <button key={item.id} type="button" role="radio" aria-checked={relation === item.id}
          className={relation === item.id ? styles.active : undefined} onClick={() => setRelation(item.id)}>{item.label} 궁합</button>)}
      </div>
      <fieldset disabled={loading} className={styles.pair}>
        <PersonFields title="나" idPrefix="a" value={people[0]} onChange={next => setPeople([next, people[1]])} />
        <div className={styles.join} aria-hidden="true"><Icon name={relation === "love" ? "heart" : "star"} /></div>
        <PersonFields title="상대" idPrefix="b" value={people[1]} onChange={next => setPeople([people[0], next])} />
      </fieldset>
      <button className={`button ${styles.submit}`} type="submit" disabled={loading}>
        {loading ? "두 사람의 하늘을 살펴보는 중" : <>{RELATIONS.find(item => item.id === relation)!.label} 궁합 보기 <Icon name="arrow" /></>}
      </button>
      <div aria-live="polite">{loading ? <p className="help">{slow ? SLOW_SERVER_NOTICE : "잠시만 기다려 주세요."}</p> : null}{error ? <p className="error" role="alert">{error}</p> : null}</div>
      <p className="help">입력한 출생 정보와 이름은 저장되지 않아요. 태어난 곳의 현지 시각을 입력해 주세요.</p>
    </form>

    {result && shown ? <section ref={resultRef} className={styles.result} aria-label="궁합 결과" tabIndex={-1}>
      <div className={styles.stars}>
        {result.people.map((person, index) => {
          const names = constellationNames(person.star.constellationCode);
          return <div key={index} className={styles.star}>
            {names ? <Image src={names.illustrationSrc} alt="" width={160} height={160} /> : <span className={styles.seal}><Icon name="star" /></span>}
            <span className={styles.who}>{person.label}{person.timeUnknown ? " · 참고 별" : ""}</span>
            <strong>{person.star.name}</strong>
            <span className="help">{person.star.constellationKo ?? "별자리 정보 없음"}{person.star.planetsKo.length ? ` · ${person.star.planetsKo.join("·")}의 성질` : ""}</span>
          </div>;
        })}
      </div>
      <div className={styles.score}>
        <span className="eyebrow">{shown.label} 궁합</span>
        <p><strong>{shown.score}</strong><span>/ 100</span><em data-grade={shown.grade}>{shown.grade}</em></p>
      </div>
      <div className={styles.others} role="radiogroup" aria-label="다른 궁합 보기">
        {RELATIONS.map(item => <button key={item.id} type="button" role="radio" aria-checked={relation === item.id}
          className={relation === item.id ? styles.active : undefined} onClick={() => setRelation(item.id)}>
          {item.label} <b>{result.results[item.id].score}</b></button>)}
      </div>
      <div className={styles.text}>{shown.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      {result.people.some(person => person.timeUnknown) ? <p className="help">시간 모름을 선택한 사람은 낮 12시 기준의 참고 별로 계산했어요. 실제 출생 시각에 따라 별이 달라질 수 있어요.</p> : null}
      <p className="help">궁합 점수는 두 별에 붙은 전통 행성 성질의 우호·적대 관계(William Lilly, 1647)와 관계별로 각 행성이 맡는 역할로 매긴 상징적 지표입니다.</p>
    </section> : null}
  </div>;
}

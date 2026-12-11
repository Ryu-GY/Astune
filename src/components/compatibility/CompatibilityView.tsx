"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CitySearch, type BirthLocation } from "@/components/forms/CitySearch";
import { Icon } from "@/components/ui/Icon";
import { constellationNames } from "@/lib/astronomy/constellations";
import { SLOW_SERVER_NOTICE, useSlowNotice } from "@/lib/utils/server-warmup";
import type { ApiResponse } from "@/types/api";
import type { CompatibilityResponse } from "@/server/services/compatibility-service";
import { encodeCompatCode } from "@/lib/share/compat-card-code";
import styles from "./CompatibilityView.module.css";

const RELATIONS = [
  { id: "love", label: "연애" }, { id: "friend", label: "친구" }, { id: "family", label: "가족" }, { id: "work", label: "동료" },
] as const;
type RelationId = (typeof RELATIONS)[number]["id"];

type PersonForm = { id: number; name: string; birthDate: string; birthTime: string; timeUnknown: boolean; location: BirthLocation | null; dstFold: "" | "0" | "1"; askFold: boolean };
let nextId = 0;
const emptyPerson = (): PersonForm => ({ id: nextId++, name: "", birthDate: "2000-01-01", birthTime: "12:00", timeUnknown: false, location: null, dstFold: "", askFold: false });
const MAX_PEOPLE = 6;
const titleFor = (index: number, count: number) => index === 0 ? "나" : count === 2 ? "상대" : `${index + 1}번째 사람`;

function PersonFields({ title, value, onChange, idPrefix, onRemove }: {
  title: string; value: PersonForm; onChange: (next: PersonForm) => void; idPrefix: string; onRemove?: () => void;
}) {
  const set = (patch: Partial<PersonForm>) => onChange({ ...value, ...patch });
  return <fieldset className={styles.person}>
    <legend>{title}</legend>
    {onRemove ? <button type="button" className={styles.remove} onClick={onRemove} aria-label={`${title} 빼기`}>빼기</button> : null}
    <div><label className="label" htmlFor={`${idPrefix}-name`}>이름 <span className="optional">선택</span></label>
      <input className="input" id={`${idPrefix}-name`} maxLength={50} value={value.name} placeholder={title} onChange={event => set({ name: event.target.value })} /></div>
    <div className={styles.when}>
      <div><label className="label" htmlFor={`${idPrefix}-date`}>생년월일</label>
        <input className="input" id={`${idPrefix}-date`} type="date" required value={value.birthDate} onChange={event => set({ birthDate: event.target.value })} /></div>
      <div><label className="label" htmlFor={`${idPrefix}-time`}>태어난 시간</label>
        <input className="input" id={`${idPrefix}-time`} type="time" required={!value.timeUnknown} disabled={value.timeUnknown} value={value.timeUnknown ? "" : value.birthTime} onChange={event => set({ birthTime: event.target.value })} />
        <label className={styles.check}><input type="checkbox" checked={value.timeUnknown} onChange={event => set({ timeUnknown: event.target.checked })} />시간 모름</label></div>
    </div>
    {value.askFold && !value.timeUnknown ? <div><label className="label" htmlFor={`${idPrefix}-fold`}>서머타임으로 두 번 있었던 시각</label>
      <select className="select" id={`${idPrefix}-fold`} value={value.dstFold} onChange={event => set({ dstFold: event.target.value as PersonForm["dstFold"] })}>
        <option value="">골라 주세요</option><option value="0">첫 번째 시각 (서머타임 중)</option><option value="1">두 번째 시각 (서머타임이 끝난 뒤)</option>
      </select></div> : null}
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
    ...(!person.timeUnknown && person.dstFold !== "" ? { dstFold: Number(person.dstFold) } : {}),
  };
}

export function CompatibilityView() {
  const [relation, setRelation] = useState<RelationId>("love");
  const [people, setPeople] = useState<PersonForm[]>(() => [emptyPerson(), emptyPerson()]);
  const [copied, setCopied] = useState(false);
  const update = (index: number, next: PersonForm) => setPeople(list => list.map((item, i) => i === index ? next : item));
  const [result, setResult] = useState<CompatibilityResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const slow = useSlowNotice(loading);
  const resultRef = useRef<HTMLElement>(null);
  useEffect(() => { if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [result]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (people.some(person => !person.location)) { setError(people.length === 2 ? "두 사람 모두 태어난 도시를 검색해서 선택해 주세요." : "모든 사람의 태어난 도시를 검색해서 선택해 주세요."); return; }
    setLoading(true); setResult(null); setCopied(false);
    try {
      const response = await fetch("/api/v1/compatibility", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relation, people: people.map(body) }) });
      const json = await response.json() as ApiResponse<CompatibilityResponse>;
      const person = !json.success ? (json.error.details as { person?: number } | null)?.person : undefined;
      if (!json.success && response.status < 500 && person !== undefined && people[person]) {
        const who = people[person].name.trim() || titleFor(person, people.length);
        if (json.error.code === "LOCAL_TIME_AMBIGUOUS") {
          update(person, { ...people[person], askFold: true });
          throw new Error(`${who}의 출생 시각은 서머타임이 끝나면서 하루에 두 번 있었던 시각이에요. ${who} 칸에 생긴 선택지에서 첫 번째와 두 번째 중 하나를 골라 주세요.`);
        }
        if (json.error.code === "LOCAL_TIME_NONEXISTENT") throw new Error(`${who}의 출생 시각은 서머타임이 시작되면서 건너뛴, 실제로는 없던 시각이에요. 날짜와 시각을 다시 확인해 주세요.`);
        if (json.error.code === "BIRTH_DATE_IN_FUTURE") throw new Error(`${who}의 생년월일이 오늘보다 뒤예요. 날짜를 다시 확인해 주세요.`);
        throw new Error(`${who}: ${json.error.message}`);
      }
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
      {people.length === 2 ? <fieldset disabled={loading} className={styles.pair}>
        <PersonFields title="나" idPrefix={`p${people[0].id}`} value={people[0]} onChange={next => update(0, next)} />
        <div className={styles.join} aria-hidden="true"><Icon name={relation === "love" ? "heart" : "star"} /></div>
        <PersonFields title="상대" idPrefix={`p${people[1].id}`} value={people[1]} onChange={next => update(1, next)} />
      </fieldset> : <fieldset disabled={loading} className={styles.group}>
        {people.map((person, index) => <PersonFields key={person.id} title={titleFor(index, people.length)} idPrefix={`p${person.id}`} value={person}
          onChange={next => update(index, next)} onRemove={index > 0 ? () => { setPeople(list => list.filter(item => item.id !== person.id)); setResult(null); } : undefined} />)}
      </fieldset>}
      {people.length < MAX_PEOPLE ? <button type="button" className={`button secondary ${styles.add}`} disabled={loading}
        onClick={() => { setPeople(list => [...list, emptyPerson()]); setResult(null); }}>
        + 한 사람 더 ({people.length < 2 ? 2 : people.length + 1}명 단체 궁합)</button> : <p className="help">단체 궁합은 {MAX_PEOPLE}명까지 볼 수 있어요.</p>}
      <button className={`button ${styles.submit}`} type="submit" disabled={loading}>
        {loading ? (people.length === 2 ? "두 사람의 하늘을 살펴보는 중" : `${people.length}명의 하늘을 살펴보는 중`) : <>{people.length > 2 ? `${people.length}명 ` : ""}{RELATIONS.find(item => item.id === relation)!.label} 궁합 보기 <Icon name="arrow" /></>}
      </button>
      <div aria-live="polite">{loading ? <p className="help">{slow ? SLOW_SERVER_NOTICE : "잠시만 기다려 주세요."}</p> : null}{error ? <p className="error" role="alert">{error}</p> : null}</div>
      <p className="help">입력한 출생 정보와 이름은 저장되지 않아요. 태어난 곳의 현지 시각을 입력해 주세요.</p>
    </form>

    {result && result.people.length > 2 ? <GroupResult result={result} relation={relation} onRelation={setRelation} resultRef={resultRef} /> : null}
    {result && shown && result.people.length === 2 ? <section ref={resultRef} className={styles.result} aria-label="궁합 결과" tabIndex={-1}>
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
      <ShareCompat code={encodeCompatCode(result.people[0].star.hipId, result.people[1].star.hipId, relation)} copied={copied} onCopied={setCopied} />
      {result.people.some(person => person.timeUnknown) ? <p className="help">시간 모름을 선택한 사람은 낮 12시 기준의 참고 별로 계산했어요. 실제 출생 시각에 따라 별이 달라질 수 있어요.</p> : null}
      <p className="help">궁합 점수는 두 별에 붙은 전통 행성 성질의 우호·적대 관계(William Lilly, 1647)와 관계별로 각 행성이 맡는 역할로 매긴 상징적 지표입니다.</p>
    </section> : null}
  </div>;
}

function ShareCompat({ code, copied, onCopied }: { code: string; copied: boolean; onCopied: (value: boolean) => void }) {
  const url = `/c/${code}`;
  async function share() {
    const full = new URL(url, window.location.origin).toString();
    try {
      if (navigator.share) { await navigator.share({ title: "우리 별 궁합", url: full }); return; }
      await navigator.clipboard.writeText(full); onCopied(true);
    } catch { /* the person closed the share sheet */ }
  }
  return <div className={styles.share}>
    <button type="button" className="button" onClick={share}>{copied ? "링크를 복사했어요" : "궁합 카드 공유하기"}</button>
    <a className="button secondary" href={url} target="_blank" rel="noopener">카드 미리 보기</a>
    <p className="help">공유 카드에는 두 별과 점수만 담기고, 이름과 출생 정보는 담기지 않아요.</p>
  </div>;
}

function GroupResult({ result, relation, onRelation, resultRef }: {
  result: CompatibilityResponse; relation: RelationId; onRelation: (id: RelationId) => void; resultRef: React.RefObject<HTMLElement | null>;
}) {
  const group = result.group[relation];
  const ranked = result.pairs.map((pair, index) => ({ pair, index })).sort((x, y) => y.pair.results[relation].score - x.pair.results[relation].score);
  const name = (index: number) => result.people[index].label;
  const label = RELATIONS.find(item => item.id === relation)!.label;
  return <section ref={resultRef} className={styles.result} aria-label="단체 궁합 결과" tabIndex={-1}>
    <div className={styles.groupStars}>
      {result.people.map((person, index) => {
        const names = constellationNames(person.star.constellationCode);
        return <div key={index} className={styles.star}>
          {names ? <Image src={names.illustrationSrc} alt="" width={96} height={96} /> : <span className={styles.seal}><Icon name="star" /></span>}
          <span className={styles.who}>{person.label}{person.timeUnknown ? " · 참고 별" : ""}</span>
          <strong>{person.star.name}</strong>
          <span className="help">{person.star.planetsKo.length ? `${person.star.planetsKo.join("·")}의 성질` : "성질 기록 없음"}</span>
        </div>;
      })}
    </div>
    <div className={styles.score}>
      <span className="eyebrow">{result.people.length}명의 {label} 궁합 평균</span>
      <p><strong>{group.average}</strong><span>/ 100</span><em data-grade={group.grade}>{group.grade}</em></p>
    </div>
    <div className={styles.others} role="radiogroup" aria-label="다른 궁합 보기">
      {RELATIONS.map(item => <button key={item.id} type="button" role="radio" aria-checked={relation === item.id}
        className={relation === item.id ? styles.active : undefined} onClick={() => onRelation(item.id)}>
        {item.label} <b>{result.group[item.id].average}</b></button>)}
    </div>
    <dl className={styles.groupLine}>
      <div><dt>가장 잘 맞는 짝</dt><dd>{name(result.pairs[group.best].a)} · {name(result.pairs[group.best].b)}</dd></div>
      {group.best !== group.hardest ? <div><dt>조금 더 알아 가야 할 짝</dt><dd>{name(result.pairs[group.hardest].a)} · {name(result.pairs[group.hardest].b)}</dd></div> : null}
    </dl>
    <ol className={styles.pairs}>
      {ranked.map(({ pair, index }) => {
        const shown = pair.results[relation];
        return <li key={index}><details>
          <summary><span>{name(pair.a)} <i aria-hidden="true">×</i> {name(pair.b)}</span><b>{shown.score}</b><em data-grade={shown.grade}>{shown.grade}</em></summary>
          <div className={styles.text}>{shown.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>
        </details></li>;
      })}
    </ol>
    {result.people.some(person => person.timeUnknown) ? <p className="help">시간 모름을 선택한 사람은 낮 12시 기준의 참고 별로 계산했어요.</p> : null}
    <p className="help">단체 궁합은 모든 두 사람 짝의 궁합을 각각 계산해 평균을 낸 상징적 지표예요.</p>
  </section>;
}

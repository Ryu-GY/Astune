"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { StarEntry } from "@/lib/stars/encyclopedia";
import styles from "./Stars.module.css";

const PLANETS = ["목성", "금성", "수성", "화성", "토성"];

export function StarIndex({ stars }: { stars: StarEntry[] }) {
  const [query, setQuery] = useState("");
  const [planet, setPlanet] = useState("");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stars.filter(star => (!planet || star.planetsKo[0] === planet)
      && (!q || [star.name, ...star.namesKo, star.constellationKo, star.constellationEn, ...star.keywords].some(text => text.toLowerCase().includes(q))));
  }, [stars, query, planet]);
  return <>
    <div className={styles.filters}>
      <label className="sr-only" htmlFor="star-search">별 검색</label>
      <input id="star-search" className="input" type="search" placeholder="별 이름, 별자리, 키워드로 찾기" value={query} onChange={event => setQuery(event.target.value)} />
      <div className={styles.chips} role="group" aria-label="행성 성질로 거르기">
        <button type="button" aria-pressed={!planet} onClick={() => setPlanet("")}>전체</button>
        {PLANETS.map(name => <button type="button" key={name} aria-pressed={planet === name} onClick={() => setPlanet(planet === name ? "" : name)}>{name}</button>)}
      </div>
    </div>
    <p className={styles.count} role="status">{shown.length}개의 별</p>
    <ul className={styles.grid}>{shown.map(star => <li key={star.hipId}>
      <Link href={`/stars/${star.hipId}`}>
        {star.illustrationSrc ? <Image src={star.illustrationSrc} alt="" width={120} height={120} sizes="96px" /> : null}
        <strong>{star.name}</strong>
        <span>{star.constellationKo} · {star.magnitude.toFixed(2)}등급</span>
        <small>{star.planetsKo.length ? `${star.planetsKo.join("·")}의 별` : "행성 기록 없음"}</small>
      </Link>
    </li>)}</ul>
    {!shown.length ? <p className="help">찾는 별이 없어요. 다른 이름으로 검색해 보세요.</p> : null}
  </>;
}

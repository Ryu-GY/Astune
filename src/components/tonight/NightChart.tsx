import { clock } from "@/lib/astronomy/night-format";
import type { StarNight } from "@/lib/astronomy/night-client";
import styles from "./Tonight.module.css";

const W = 640, H = 200, TOP = 12, BOTTOM = 28, MAX = 90;

/** The star's height through the night (noon to noon), with dark hours shaded and the horizon marked. */
export function NightChart({ night }: { night: StarNight }) {
  const { star, sun, start, stepMinutes } = night.series;
  const n = star.length;
  const x = (i: number) => (i / (n - 1)) * W;
  const plotH = H - TOP - BOTTOM;
  const horizon = TOP + plotH * (MAX / (MAX * 2));
  const y = (alt: number) => horizon - (Math.max(-MAX, Math.min(MAX, alt)) / MAX) * (plotH / 2);
  const path = star.map((alt, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(alt).toFixed(1)}`).join("");
  const dark: Array<[number, number]> = [];
  sun.forEach((alt, i) => {
    if (alt < -12) { const last = dark.at(-1); if (last && last[1] === i - 1) last[1] = i; else dark.push([i, i]); }
  });
  const startMs = new Date(start).getTime();
  const offset = start.slice(19).replace(/^\.\d+/, "");
  const labelAt = (i: number) => {
    const iso = new Date(startMs + i * stepMinutes * 60000 + parseOffset(offset)).toISOString();
    return clock(iso);
  };
  const ticks = [0, 36, 72, 108, 144].filter(i => i < n);
  const peak = star.indexOf(Math.max(...star));
  return (
    <figure className={styles.chart}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${night.starName}의 높이 변화: 가장 높을 때 ${Math.round(night.highest.altitudeDeg)}도`}>
        {dark.map(([a, b]) => <rect key={a} x={x(a)} y={TOP} width={Math.max(1, x(b) - x(a))} height={plotH} className={styles.dark} />)}
        <line x1={0} x2={W} y1={horizon} y2={horizon} className={styles.horizon} />
        <text x={4} y={horizon - 5} className={styles.axis}>지평선</text>
        <clipPath id="above"><rect x={0} y={0} width={W} height={horizon} /></clipPath>
        <path d={path} className={styles.below} />
        <path d={path} className={styles.line} clipPath="url(#above)" />
        {star[peak] > 0 ? <circle cx={x(peak)} cy={y(star[peak])} r={4} className={styles.peak} /> : null}
        {ticks.map(i => <text key={i} x={Math.min(W - 18, Math.max(18, x(i)))} y={H - 8} textAnchor="middle" className={styles.axis}>{labelAt(i)}</text>)}
      </svg>
      <figcaption>짙은 부분이 별이 보일 만큼 어두운 시간이에요. 선이 지평선 위에 있을 때 별이 떠 있어요.</figcaption>
    </figure>
  );
}

function parseOffset(offset: string): number {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!match) return 0;
  return (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) * 60000;
}

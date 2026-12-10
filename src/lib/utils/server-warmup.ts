"use client";

import { useEffect, useState } from "react";

/** Shown when a request outlasts SLOW_NOTICE_MS, usually because the calculation server is starting up. */
export const SLOW_SERVER_NOTICE = "계산 서버를 깨우고 있어요. 한동안 쉬고 있었다면 처음 한 번은 30초~1분 정도 걸릴 수 있어요.";
const SLOW_NOTICE_MS = 6000;

let warmupSent = false;

/** Asks the calculation server to start once per page load, before the user submits anything. */
export function useCalculationServerWarmup() {
  useEffect(() => {
    if (warmupSent) return;
    warmupSent = true;
    fetch("/api/v1/warmup", { method: "POST", keepalive: true }).catch(() => { warmupSent = false; });
  }, []);
}

/** True once `active` has stayed on for longer than a normal response takes. */
export function useSlowNotice(active: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) { setSlow(false); return; }
    const timer = window.setTimeout(() => setSlow(true), SLOW_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [active]);
  return active && slow;
}

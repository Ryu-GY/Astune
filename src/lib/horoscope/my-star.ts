/** The browser remembers only the star's catalogue number, never birth data, so the daily page can open on it. */
const KEY = "astune.myStar";
export function rememberMyStar(hipId: number) {
  try { window.localStorage.setItem(KEY, String(hipId)); } catch { /* storage may be blocked */ }
}
export function recallMyStar(): number | null {
  try { const value = Number(window.localStorage.getItem(KEY)); return Number.isInteger(value) && value > 0 ? value : null; } catch { return null; }
}

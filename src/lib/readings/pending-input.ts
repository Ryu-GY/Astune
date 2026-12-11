import type { PreviewReadingInput } from "@/types/reading";

// A guest who leaves for Google sign-in keeps what they typed, in this tab only, until the star finder reads it back.
const KEY = "astune:pending-reading-input";

export function savePendingInput(input: PreviewReadingInput) {
  try { sessionStorage.setItem(KEY, JSON.stringify(input)); } catch { /* storage unavailable: they type it again */ }
}

export function takePendingInput(): PreviewReadingInput | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    const input = raw ? JSON.parse(raw) as PreviewReadingInput : null;
    return input && typeof input.birthAtLocal === "string" && typeof input.timezone === "string"
      && Number.isFinite(input.latitude) && Number.isFinite(input.longitude) ? input : null;
  } catch { return null; }
}

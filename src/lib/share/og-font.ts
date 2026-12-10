const cache = new Map<string, Promise<ArrayBuffer | null>>();

/**
 * Load a Noto Serif KR subset holding only the glyphs on the card. The bundled OG font has no Hangul,
 * and a subset keeps each image request small. Returns null when the font service is unreachable,
 * so the card still renders (without Hangul glyphs) instead of failing.
 */
export function loadCardFont(text: string, weight: 500 | 700): Promise<ArrayBuffer | null> {
  const glyphs = [...new Set(text)].sort().join("");
  const key = `${weight}:${glyphs}`;
  let font = cache.get(key);
  if (!font) {
    font = fetchFont(glyphs, weight);
    cache.set(key, font);
    if (cache.size > 200) cache.delete(cache.keys().next().value!);
  }
  return font;
}

async function fetchFont(glyphs: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@${weight}&text=${encodeURIComponent(glyphs)}`;
    const css = await (await fetch(url, { signal: AbortSignal.timeout(5000) })).text();
    const source = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!source) return null;
    const response = await fetch(source, { signal: AbortSignal.timeout(5000) });
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

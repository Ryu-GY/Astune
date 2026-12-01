const DEFAULT_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

/** Origin allowed for map tiles. `{s}` subdomain templates become a host wildcard. */
export function tileImageSource(tileUrl = process.env.NEXT_PUBLIC_MAP_TILE_URL || DEFAULT_TILE_URL): string | null {
  const match = /^https:\/\/([^/?#]+)/i.exec(tileUrl.trim());
  if (!match) return null;
  const host = match[1].replace(/\{s\}/g, "*");
  // Only plain host names (optionally one leading wildcard label) are allowed into the policy.
  return /^(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(host) ? `https://${host}` : null;
}

export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

/**
 * Strict nonce-based policy for HTML pages.
 * Scripts and <style> elements need the per-request nonce; style attributes stay allowed because
 * server-rendered React markup and Leaflet use them, and attributes cannot execute script.
 */
export function pageContentSecurityPolicy(nonce: string, {
  isDev = false, tileSource = tileImageSource(), upgradeInsecure = !isDev,
}: { isDev?: boolean; tileSource?: string | null; upgradeInsecure?: boolean } = {}): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": isDev ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`],
    "style-src-attr": ["'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", ...(tileSource ? [tileSource] : [])],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    "frame-src": ["'none'"],
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "media-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  if (upgradeInsecure) policy.push("upgrade-insecure-requests");
  return policy.join("; ");
}

/** API responses are JSON only and never need to load or run anything. */
export const API_CONTENT_SECURITY_POLICY = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

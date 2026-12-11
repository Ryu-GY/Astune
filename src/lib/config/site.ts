/** Public origin for absolute links (sitemap, robots). The auth origin is the site's own origin in production. */
export const SITE_URL = (process.env.BETTER_AUTH_URL || "https://astune.vercel.app").replace(/\/$/, "");

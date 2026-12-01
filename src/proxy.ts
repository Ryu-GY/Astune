import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createNonce, pageContentSecurityPolicy } from "@/lib/security/csp";

// Every HTML page gets a fresh nonce. Next.js reads it from the request CSP header and
// attaches it to its own scripts and styles during (dynamic) server rendering.
export function proxy(request: NextRequest) {
  const nonce = createNonce();
  const isDev = process.env.NODE_ENV === "development";
  // Upgrading only makes sense for pages served over HTTPS; a local production run uses plain http.
  const upgradeInsecure = !isDev && request.nextUrl.protocol === "https:";
  const policy = pageContentSecurityPolicy(nonce, { isDev, upgradeInsecure });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages only: API routes, build assets and public files get their headers from next.config.ts.
      source: "/((?!api/|_next/static|_next/image|images/|favicon.ico|robots.txt|sitemap.xml).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};

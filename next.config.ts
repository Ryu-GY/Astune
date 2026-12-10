import type { NextConfig } from "next";
import { API_CONTENT_SECURITY_POLICY } from "./src/lib/security/csp";

// Page CSP is per request (nonce) and set in src/proxy.ts; these headers apply to every response.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), " +
      "magnetometer=(), gyroscope=(), accelerometer=(), display-capture=(), browsing-topics=()",
  },
];

const config: NextConfig = {
  // Keep verification builds separate from a running development server.
  distDir: process.env.ASTUNE_NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  // Share-card illustrations are read from disk at request time; make sure they ship with the function.
  outputFileTracingIncludes: {
    "/s/[code]/opengraph-image": ["./data/share-illustrations/*.jpg"],
    "/s/[code]/card": ["./data/share-illustrations/*.jpg"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [{ key: "Content-Security-Policy", value: API_CONTENT_SECURITY_POLICY }],
      },
    ];
  },
};
export default config;

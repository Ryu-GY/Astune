import { test } from "node:test";
import assert from "node:assert/strict";
import { API_CONTENT_SECURITY_POLICY, createNonce, pageContentSecurityPolicy, tileImageSource } from "../src/lib/security/csp";
import { RateLimiter, clientIp, enforceApiRateLimit } from "../src/lib/security/rate-limit";
import { MAX_JSON_BODY_BYTES, readJsonBody } from "../src/lib/utils/request-body";
import { handleApiRequest, ok } from "../src/lib/utils/http";
import { AppError } from "../src/lib/errors/app-error";

const directives = (policy: string) => new Map(policy.split("; ").map(part => {
  const [name, ...values] = part.split(" ");
  return [name, values] as const;
}));

test("production page CSP allows only nonce scripts and nonce style elements", () => {
  const nonce = createNonce();
  const policy = directives(pageContentSecurityPolicy(nonce, { tileSource: "https://tile.openstreetmap.org" }));
  assert.deepEqual(policy.get("script-src"), ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"]);
  assert.deepEqual(policy.get("style-src"), ["'self'", `'nonce-${nonce}'`]);
  for (const name of ["script-src", "style-src"]) {
    assert.ok(!policy.get(name)!.some(value => value === "'unsafe-inline'" || value === "'unsafe-eval'"), name);
  }
  assert.deepEqual(policy.get("object-src"), ["'none'"]);
  assert.deepEqual(policy.get("frame-ancestors"), ["'none'"]);
  assert.deepEqual(policy.get("connect-src"), ["'self'"]);
  assert.ok(policy.get("img-src")!.includes("https://tile.openstreetmap.org"));
  assert.ok(policy.has("upgrade-insecure-requests"));
});

test("nonces are unique, unguessable base64 values", () => {
  const nonces = new Set(Array.from({ length: 200 }, createNonce));
  assert.equal(nonces.size, 200);
  for (const nonce of nonces) assert.match(nonce, /^[A-Za-z0-9+/]{22}==$/);
});

test("development CSP keeps React debugging working without weakening production", () => {
  const policy = directives(pageContentSecurityPolicy("abc", { isDev: true, tileSource: null }));
  assert.ok(policy.get("script-src")!.includes("'unsafe-eval'"));
  assert.ok(!policy.has("upgrade-insecure-requests"));
});

test("only plain https tile hosts can enter the image policy", () => {
  assert.equal(tileImageSource("https://tile.openstreetmap.org/{z}/{x}/{y}.png"), "https://tile.openstreetmap.org");
  assert.equal(tileImageSource("https://{s}.tile.example.org/{z}/{x}/{y}.png"), "https://*.tile.example.org");
  assert.equal(tileImageSource("http://tile.example.org/{z}.png"), null);
  assert.equal(tileImageSource("https://evil.example; script-src *"), null);
  assert.equal(tileImageSource("javascript:alert(1)"), null);
});

test("API CSP forbids loading or framing anything", () => {
  assert.match(API_CONTENT_SECURITY_POLICY, /default-src 'none'/);
  assert.match(API_CONTENT_SECURITY_POLICY, /frame-ancestors 'none'/);
});

test("rate limiter blocks after the limit and resets after the window", () => {
  let now = 0;
  const limiter = new RateLimiter(() => now);
  const rule = { limit: 3, windowMs: 60_000 };
  assert.equal(limiter.hit("a", rule), null);
  assert.equal(limiter.hit("a", rule), null);
  assert.equal(limiter.hit("a", rule), null);
  assert.equal(limiter.hit("a", rule), 60);
  assert.equal(limiter.hit("b", rule), null, "other clients are counted separately");
  now = 30_000;
  assert.equal(limiter.hit("a", rule), 30);
  now = 60_000;
  assert.equal(limiter.hit("a", rule), null);
});

test("client IP comes from the proxy header and rejects malformed values", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(new Headers({ "x-real-ip": "2001:db8::1" })), "2001:db8::1");
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "<script>" })), null);
  assert.equal(clientIp(new Headers()), null);
});

test("preview requests are limited per client with Retry-After", async () => {
  const limiter = new RateLimiter(() => 0);
  const request = (ip: string) => new Request("https://astune.test/api/v1/readings/preview", {
    method: "POST", headers: { "x-forwarded-for": ip },
  });
  for (let i = 0; i < 20; i += 1) enforceApiRateLimit(request("198.51.100.1"), limiter);
  assert.throws(() => enforceApiRateLimit(request("198.51.100.1"), limiter),
    (error: unknown) => error instanceof AppError && error.code === "RATE_LIMITED" && error.statusCode === 429);
  enforceApiRateLimit(request("198.51.100.2"), limiter);
  // A different bucket keeps its own budget.
  enforceApiRateLimit(new Request("https://astune.test/api/v1/horoscopes/daily", { headers: { "x-forwarded-for": "198.51.100.1" } }), limiter);
});

test("rate limited API responses use the shared error contract", async () => {
  const ip = "192.0.2.250";
  let response: Response | undefined;
  for (let i = 0; i < 21; i += 1) {
    response = await handleApiRequest(new Request("https://astune.test/api/v1/readings/preview", {
      method: "POST", headers: { "x-forwarded-for": ip },
    }), async () => ok({ done: true }));
  }
  assert.equal(response!.status, 429);
  assert.ok(Number(response!.headers.get("retry-after")) >= 1);
  const body = await response!.json();
  assert.equal(body.error.code, "RATE_LIMITED");
});

test("JSON bodies over the limit are rejected even without Content-Length", async () => {
  const big = JSON.stringify({ text: "x".repeat(MAX_JSON_BODY_BYTES) });
  const stream = new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode(big)); controller.close(); } });
  const request = new Request("https://astune.test/api/x", { method: "POST", body: stream, duplex: "half" } as RequestInit);
  await assert.rejects(readJsonBody(request), (error: unknown) => error instanceof AppError && error.code === "PAYLOAD_TOO_LARGE");

  const declared = new Request("https://astune.test/api/x", { method: "POST", body: "{}", headers: { "content-length": String(MAX_JSON_BODY_BYTES + 1) } });
  await assert.rejects(readJsonBody(declared), (error: unknown) => error instanceof AppError && error.statusCode === 413);
});

test("normal and malformed JSON bodies keep their previous behaviour", async () => {
  const body = { birthDate: "1995-05-05", note: "한글" };
  assert.deepEqual(await readJsonBody(new Request("https://astune.test/api/x", { method: "POST", body: JSON.stringify(body) })), body);
  await assert.rejects(readJsonBody(new Request("https://astune.test/api/x", { method: "POST", body: "{" })),
    (error: unknown) => error instanceof AppError && error.code === "VALIDATION_ERROR");
  await assert.rejects(readJsonBody(new Request("https://astune.test/api/x", { method: "POST" })),
    (error: unknown) => error instanceof AppError && error.code === "VALIDATION_ERROR");
});

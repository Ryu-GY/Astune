from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse

from app.core.error_policy import public_error
from app.core.telemetry import record_error

MAX_BODY_BYTES = 64 * 1024

# The service answers JSON to the Next.js server only; nothing it returns should be framed,
# sniffed, run as a page or cached. The local-only API docs need their own scripts, so they are exempt.
API_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
}
DOCS_PATHS = ("/docs", "/redoc", "/openapi.json")


class _BodyTooLarge(Exception):
    pass


class SecurityMiddleware:
    """Adds security headers and rejects request bodies over MAX_BODY_BYTES."""

    def __init__(self, app, max_body_bytes: int = MAX_BODY_BYTES):
        self.app = app
        self.max_body_bytes = max_body_bytes

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        docs = scope["path"].startswith(DOCS_PATHS)

        async def send_secured(message):
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                for name, value in API_HEADERS.items():
                    if not (docs and name == "Content-Security-Policy"):
                        headers[name] = value
            await send(message)

        declared = Headers(scope=scope).get("content-length", "")
        if declared.isdigit() and int(declared) > self.max_body_bytes:
            return await self._reject(scope, receive, send_secured)

        received = 0

        async def receive_limited():
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_body_bytes:
                    raise _BodyTooLarge
            return message

        response_started = False

        async def send_tracked(message):
            nonlocal response_started
            if message["type"] == "http.response.start":
                response_started = True
            await send_secured(message)

        try:
            await self.app(scope, receive_limited, send_tracked)
        except _BodyTooLarge:
            if response_started:
                raise
            await self._reject(scope, receive, send_secured)

    async def _reject(self, scope, receive, send):
        status, error = public_error("PAYLOAD_TOO_LARGE")
        record_error(error["code"])
        error["request_id"] = scope.get("state", {}).get("request_id")
        await JSONResponse({"success": False, "error": error}, status_code=status)(scope, receive, send)

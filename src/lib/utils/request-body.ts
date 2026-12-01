import { AppError } from "@/lib/errors/app-error";

/** Largest accepted JSON body. Rule templates are the biggest legitimate payload (a few KB each). */
export const MAX_JSON_BODY_BYTES = 64 * 1024;

const tooLarge = () => new AppError("요청 내용이 너무 큽니다.", { code: "PAYLOAD_TOO_LARGE", statusCode: 413 });

export async function readJsonBody(request: Request, maxBytes = MAX_JSON_BODY_BYTES): Promise<unknown> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) throw tooLarge();
  const text = await readLimitedText(request, maxBytes);
  try { return JSON.parse(text); }
  catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new AppError("JSON 요청을 확인해 주세요.", { code: "VALIDATION_ERROR", statusCode: 400 });
  }
}

/** Reads the body as UTF-8 and stops as soon as it passes the limit, whatever Content-Length claims. */
async function readLimitedText(request: Request, maxBytes: number): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      throw tooLarge();
    }
    chunks.push(value);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(body);
}

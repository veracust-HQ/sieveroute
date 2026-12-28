import { z } from "zod";
import { runProvider, ProviderHttpError } from "../../../lib/providers";
import { isAllowedProviderModel } from "../../../lib/providers/allowlist";
import { redactSecret } from "../../../lib/providers/security";

const MAX_BODY_BYTES = 32 * 1024;
const Input = z.object({
  provider: z.enum(["groq", "gemini", "openrouter", "huggingface", "mistral"]),
  model: z.string().min(1).max(120),
  prompt: z.string().min(1).max(20_000),
  apiKey: z.string().min(8).max(512),
}).strict();

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

async function readBody(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function jsonError(error: string, status: number): Response {
  return Response.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return jsonError("Content-Type must be application/json", 415);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonError("Request body is too large", 413);
  }

  let rawBody: string | null;
  try {
    rawBody = await readBody(request);
  } catch {
    return jsonError("Unable to read request body", 400);
  }
  if (rawBody === null) return jsonError("Request body is too large", 413);

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonError("Invalid JSON request body", 400);
  }

  const parsed = Input.safeParse(body);
  if (!parsed.success) return jsonError("Invalid request payload", 400);
  const input = parsed.data;
  if (!isAllowedProviderModel(input.provider, input.model)) {
    return jsonError("This provider/model combination is not allowlisted", 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const output = await runProvider({ ...input, signal: controller.signal });
    return Response.json(
      { ...output, text: redactSecret(output.text, input.apiKey) },
      { status: 200, headers },
    );
  } catch (error) {
    if (controller.signal.aborted) return jsonError("Provider request timed out", 504);
    if (error instanceof ProviderHttpError && error.httpStatus > 0) {
      const status = [400, 401, 403, 404, 408, 413, 429].includes(error.httpStatus)
        ? error.httpStatus
        : 502;
      return jsonError(`Provider request failed (HTTP ${error.httpStatus})`, status);
    }
    return jsonError("Provider request failed", 502);
  } finally {
    clearTimeout(timeout);
  }
}

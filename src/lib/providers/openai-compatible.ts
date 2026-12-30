import type { RunInput, RunOutput } from "./types";
import { ProviderHttpError } from "./types";

export async function openAiCompatible(
  input: RunInput | (Pick<RunInput, "model" | "prompt" | "signal"> & { provider: "local" }),
  endpoint: string,
  extraHeaders: Record<string, string> = {},
): Promise<RunOutput> {
  const started = performance.now();
  let response: Response;
  let body: string;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      signal: input.signal,
      ...(input.provider === "local" ? { redirect: "error" as const } : {}),
      headers: input.provider === "local"
        ? { "content-type": "application/json" }
        : {
            "content-type": "application/json",
            authorization: `Bearer ${input.apiKey}`,
            ...extraHeaders,
          },
      body: JSON.stringify({
        model: input.model,
        messages: [{ role: "user", content: input.prompt }],
        temperature: 0,
      }),
    });
    body = await response.text();
  } catch {
    throw new ProviderHttpError("Provider network request failed", 0, performance.now() - started);
  }

  const latencyMs = performance.now() - started;
  if (!response.ok) {
    throw new ProviderHttpError("Provider rejected the request", response.status, latencyMs);
  }

  let data: {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  try {
    data = JSON.parse(body);
  } catch {
    throw new ProviderHttpError("Provider returned invalid JSON response", response.status, latencyMs);
  }

  const text = data.choices?.[0]?.message?.content;
  if (typeof text !== "string") {
    throw new ProviderHttpError("Provider response did not contain message text", response.status, latencyMs);
  }
  return {
    text,
    inputTokens: data.usage?.prompt_tokens,
    outputTokens: data.usage?.completion_tokens,
    latencyMs,
    httpStatus: response.status,
  };
}

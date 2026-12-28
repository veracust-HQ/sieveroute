import { afterEach, describe, expect, it, vi } from "vitest";
import { openAiCompatible } from "./openai-compatible";
import { runGemini } from "./gemini";

const input = {
  provider: "groq" as const,
  model: "openai/gpt-oss-20b",
  prompt: "hello",
  apiKey: "sk-test-secret-value-123",
  signal: new AbortController().signal,
};

afterEach(() => vi.unstubAllGlobals());

describe("provider adapter error handling", () => {
  it("does not include upstream error bodies in OpenAI-compatible exceptions", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response('{"error":{"message":"credential echo sk-test-secret-value-123"}}', { status: 403 }),
    ));
    await expect(openAiCompatible(input, "https://provider.test/chat")).rejects.toThrow("Provider rejected the request");
  });

  it("does not include upstream error bodies in Gemini exceptions", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      new Response('{"error":{"message":"credential echo sk-test-secret-value-123"}}', { status: 429 }),
    ));
    await expect(runGemini({ ...input, provider: "gemini", model: "gemini-3.5-flash-lite" })).rejects.toThrow("Gemini rejected the request");
  });
});

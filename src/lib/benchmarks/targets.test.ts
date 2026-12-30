import { afterEach, describe, expect, it, vi } from "vitest";
import { runTarget, selectTargets } from "./targets";

afterEach(() => vi.unstubAllGlobals());

describe("benchmark targets", () => {
  it("keeps a local model tag and runs without a provider key", async () => {
    const [target] = selectTargets({ BENCHMARK_MODELS: "local:qwen3:8b" });
    const signal = new AbortController().signal;
    const prompt = "  Café 中文 👋\n";
    const request = vi.fn().mockResolvedValue(Response.json({
      choices: [{ message: { content: "reply" } }],
      usage: { prompt_tokens: 37, completion_tokens: 0 },
    }));
    vi.stubGlobal("fetch", request);

    await expect(runTarget(target, prompt, signal, true)).resolves.toMatchObject({
      text: "reply", inputTokens: 37, outputTokens: 0, httpStatus: 200,
    });
    const [endpoint, init] = request.mock.calls[0];
    expect(endpoint).toBe("http://127.0.0.1:11434/v1/chat/completions");
    expect(init).toMatchObject({ method: "POST", redirect: "error", signal });
    expect(new Headers(init.headers).has("authorization")).toBe(false);
    expect(JSON.parse(init.body)).toEqual({
      model: "qwen3:8b", messages: [{ role: "user", content: prompt }], temperature: 0,
    });
  });

  it("sends a hosted key only to its own adapter in a mixed run", async () => {
    const [local, hosted] = selectTargets({
      BENCHMARK_MODELS: "local:example,groq:hosted",
      LOCAL_OPENAI_BASE_URL: "http://127.0.0.1:8080/v1/",
      GROQ_API_KEY: "test-only",
    });
    const request = vi.fn(async () => Response.json({ choices: [{ message: { content: "ok" } }] }));
    vi.stubGlobal("fetch", request);
    const signal = new AbortController().signal;
    await runTarget(local, "prompt", signal, false);
    await runTarget(hosted, "prompt", signal, false);
    expect(request).toHaveBeenNthCalledWith(1, "http://127.0.0.1:8080/v1/chat/completions",
      expect.objectContaining({ headers: { "content-type": "application/json" } }));
    expect(request).toHaveBeenNthCalledWith(2, "https://api.groq.com/openai/v1/chat/completions",
      expect.objectContaining({ headers: expect.objectContaining({ authorization: "Bearer test-only" }) }));
  });

  it.each(["https://remote.example/v1", "http://user@localhost/v1", "http://127.0.0.1/v1?key=x", "bad"])(
    "rejects an invalid local endpoint before running any models",
    (base) => {
      expect(() => selectTargets({ BENCHMARK_MODELS: "local:test", LOCAL_OPENAI_BASE_URL: base }))
        .toThrow("LOCAL_OPENAI_BASE_URL");
    },
  );

  it("never selects a local model implicitly", () => {
    expect(selectTargets({})).toEqual([]);
    expect(() => selectTargets({ BENCHMARK_MODELS: "local:" })).toThrow("Unsupported provider/model");
  });
});

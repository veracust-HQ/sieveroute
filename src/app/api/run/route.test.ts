import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/run request boundary", () => {
  it("rejects an unallowlisted model without echoing the submitted key", async () => {
    const secret = "sk-test-secret-value-123";
    const response = await POST(new Request("https://example.test/api/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "groq", model: "untrusted/model", prompt: "hello", apiKey: secret }),
    }));
    const body = await response.text();
    expect(response.status).toBe(400);
    expect(body).toContain("not allowlisted");
    expect(body).not.toContain(secret);
  });

  it("rejects oversized streamed request bodies", async () => {
    const response = await POST(new Request("https://example.test/api/run", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider: "groq", model: "openai/gpt-oss-20b", prompt: "x".repeat(40_000), apiKey: "sk-test-secret-value-123" }),
    }));
    expect(response.status).toBe(413);
    expect(await response.text()).not.toContain("sk-test-secret-value-123");
  });

  it("requires a JSON content type", async () => {
    const response = await POST(new Request("https://example.test/api/run", {
      method: "POST", headers: { "content-type": "text/plain" }, body: "not json",
    }));
    expect(response.status).toBe(415);
  });
});

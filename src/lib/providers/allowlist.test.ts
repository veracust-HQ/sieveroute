import { describe, expect, it } from "vitest";
import { isAllowedProviderModel } from "./allowlist";
import { redactSecret } from "./security";

describe("provider request safeguards", () => {
  it("allows only verified provider/model pairs", () => {
    expect(isAllowedProviderModel("groq", "openai/gpt-oss-20b")).toBe(true);
    expect(isAllowedProviderModel("gemini", "gemini-3.5-flash-lite")).toBe(true);
    expect(isAllowedProviderModel("groq", "gemini-3.5-flash-lite")).toBe(false);
    expect(isAllowedProviderModel("openrouter", "any/model")).toBe(false);
  });

  it("redacts the exact BYOK secret from arbitrary text", () => {
    expect(redactSecret("provider echoed sk-secret-value", "sk-secret-value")).toBe(
      "provider echoed [REDACTED]",
    );
    expect(redactSecret("safe text", "")).toBe("safe text");
  });
});

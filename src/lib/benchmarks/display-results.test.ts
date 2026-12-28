import { describe, expect, it } from "vitest";
import { splitDisplayModels, type DisplayModel } from "./display-results";

const model = (availabilityStatus?: DisplayModel["availabilityStatus"]): DisplayModel => ({
  provider: "gemini", model: "sample", cases: 30, passed: 27, accuracy: 0.9,
  meanLatencyMs: 100, availabilityStatus,
});

describe("dashboard result classification", () => {
  it("keeps completed measurements and separates provider availability failures", () => {
    const result = splitDisplayModels({
      measured: model("measured"),
      quota: model("quota-cutoff"),
      provider: model("provider-error"),
    });
    expect(result.measured.map((item) => item.model)).toEqual(["sample"]);
    expect(result.excluded).toHaveLength(2);
  });

  it("preserves legacy rows without an availability annotation", () => {
    const result = splitDisplayModels({ legacy: model() });
    expect(result.measured).toHaveLength(1);
    expect(result.excluded).toHaveLength(0);
  });
});

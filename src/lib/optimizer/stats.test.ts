import { describe, it, expect } from "vitest";
import { bootstrapPassRateCI, pairedMcNemarExact } from "./stats";
describe("benchmark statistical helpers", () => {
  it("returns reproducible bounded bootstrap intervals", () => { const x = [true,true,true,false,false]; const a = bootstrapPassRateCI(x, 2000, 42); expect(a).toEqual(bootstrapPassRateCI(x, 2000, 42)); expect(a.estimate).toBe(0.6); expect(a.lower).toBeGreaterThanOrEqual(0); expect(a.upper).toBeLessThanOrEqual(1); expect(a.lower).toBeLessThanOrEqual(a.estimate); expect(a.upper).toBeGreaterThanOrEqual(a.estimate); });
  it("rejects empty samples and invalid iterations", () => { expect(() => bootstrapPassRateCI([])).toThrow(); expect(() => bootstrapPassRateCI([true],0)).toThrow(); });
  it("computes paired exact sign test and ignores ties", () => { expect(pairedMcNemarExact([true,true,false,true],[false,true,true,true])).toMatchObject({modelAWins:1,modelBWins:1,ties:2,discordant:2,pValue:1}); });
  it("detects a strongly asymmetric paired win count", () => { expect(pairedMcNemarExact([true,true,true,true,false,false],[false,false,false,false,false,false]).pValue).toBeCloseTo(0.125); });
  it("requires paired vectors of equal nonzero length", () => { expect(() => pairedMcNemarExact([],[])).toThrow(); expect(() => pairedMcNemarExact([true],[false,true])).toThrow(); });
});

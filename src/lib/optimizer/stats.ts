export interface PassRateCI { estimate: number; lower: number; upper: number; iterations: number; sampleSize: number }
function rng(seed: number): () => number { let state = seed >>> 0; return () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function bootstrapPassRateCI(outcomes: readonly boolean[], iterations = 2000, seed = 42): PassRateCI {
  if (!outcomes.length) throw new Error("outcomes must not be empty");
  if (!Number.isInteger(iterations) || iterations < 1) throw new Error("iterations must be a positive integer");
  if (!Number.isInteger(seed)) throw new Error("seed must be an integer");
  const rate = outcomes.filter(Boolean).length / outcomes.length, random = rng(seed), samples: number[] = [];
  for (let b = 0; b < iterations; b++) { let passed = 0; for (let i = 0; i < outcomes.length; i++) if (outcomes[Math.floor(random() * outcomes.length)]) passed++; samples.push(passed / outcomes.length); }
  samples.sort((a, b) => a - b);
  return { estimate: rate, lower: samples[Math.floor((iterations - 1) * 0.025)], upper: samples[Math.ceil((iterations - 1) * 0.975)], iterations, sampleSize: outcomes.length };
}
export interface PairedTestResult { modelAWins: number; modelBWins: number; ties: number; discordant: number; pValue: number; method: "exact two-sided sign test" }
function choose(n: number, k: number): number { let x = 1; for (let i = 1; i <= k; i++) x = x * (n - i + 1) / i; return x; }
export function pairedMcNemarExact(modelA: readonly boolean[], modelB: readonly boolean[]): PairedTestResult {
  if (modelA.length !== modelB.length) throw new Error("paired outcomes must have equal length");
  if (!modelA.length) throw new Error("paired outcomes must not be empty");
  let a = 0, b = 0, ties = 0;
  for (let i = 0; i < modelA.length; i++) { if (modelA[i] === modelB[i]) ties++; else if (modelA[i]) a++; else b++; }
  const n = a + b, tail = Math.min(a, b);
  const pValue = n === 0 ? 1 : Math.min(1, 2 * Array.from({ length: tail + 1 }, (_, k) => choose(n, k)).reduce((s, x) => s + x, 0) / 2 ** n);
  return { modelAWins: a, modelBWins: b, ties, discordant: n, pValue, method: "exact two-sided sign test" };
}

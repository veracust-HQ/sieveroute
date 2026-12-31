import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BENCHMARK_CASES, type BenchmarkCase } from "./cases";

export type BenchmarkSuite = "v1" | "v1.1";
export function parseBenchmarkSuite(args: string[]): BenchmarkSuite {
  let suite: BenchmarkSuite = "v1";
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--suite") {
      const value = args[++i];
      if (value !== "v1" && value !== "v1.1") throw new Error("--suite must be v1 or v1.1");
      suite = value;
    } else if (arg.startsWith("--suite=")) {
      const value = arg.slice("--suite=".length);
      if (value !== "v1" && value !== "v1.1") throw new Error("--suite must be v1 or v1.1");
      suite = value;
    } else {
      throw new Error("Unknown benchmark option: " + arg);
    }
  }
  return suite;
}

export function loadBenchmarkSuite(suite: BenchmarkSuite): BenchmarkCase[] {
  if (suite === "v1") return BENCHMARK_CASES;
  const dir = join(process.cwd(), "public", "benchmarks", "v1.1");
  const read = (name: string) => JSON.parse(readFileSync(join(dir, name), "utf8")) as BenchmarkCase[];
  const cases = [
    ...read("sql-sqlite-hard.json"),
    ...read("invoice-json-hard.json"),
    ...read("policy-triage-hard.json"),
  ];
  if (cases.length !== 30) throw new Error("v1.1 suite must contain exactly 30 cases");
  return cases;
}

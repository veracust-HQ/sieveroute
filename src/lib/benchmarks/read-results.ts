import fs from "node:fs";
import path from "node:path";
import type { DisplayRun } from "./display-results";
import { splitDisplayModels } from "./display-results";

export type { DisplayModel, DisplayRun } from "./display-results";

export function readMeasuredRuns(limit = 2): Array<DisplayRun & { measuredModels: ReturnType<typeof splitDisplayModels>["measured"]; excludedModels: ReturnType<typeof splitDisplayModels>["excluded"] }> {
  try {
    const file = path.join(process.cwd(), "public/results/summary.json");
    if (!fs.existsSync(file)) return [];
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const runs = Array.isArray(data.runs) ? data.runs.slice(-limit) : [];
    return runs.map((run: { runId: string; createdAt?: string; models?: Record<string, import("./display-results").DisplayModel> }) => {
      const { measured, excluded } = splitDisplayModels(run.models ?? {});
      return { runId: run.runId, createdAt: run.createdAt, models: run.models ?? {}, measuredModels: measured, excludedModels: excluded };
    });
  } catch {
    return [];
  }
}

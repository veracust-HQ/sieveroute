export type DisplayModel = {
  provider: string;
  model: string;
  cases: number;
  passed: number;
  accuracy: number;
  meanLatencyMs: number;
  medianLatencyMs?: number;
  p95LatencyMs?: number;
  errorCount?: number;
  byTask?: Record<string, { cases: number; passed: number; accuracy: number }>;
  totalOutputTokens?: number;
  estimatedCostUsd?: number | null;
  availabilityStatus?: "measured" | "provider-error" | "quota-cutoff";
  availabilityNote?: string;
};

export type DisplayRun = {
  runId: string;
  createdAt?: string;
  models: Record<string, DisplayModel>;
};

export function splitDisplayModels(models: Record<string, DisplayModel>) {
  const rows = Object.values(models);
  return {
    measured: rows.filter((model) => !model.availabilityStatus || model.availabilityStatus === "measured"),
    excluded: rows.filter((model) => model.availabilityStatus && model.availabilityStatus !== "measured"),
  };
}

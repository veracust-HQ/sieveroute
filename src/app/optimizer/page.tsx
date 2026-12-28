"use client";

import { useEffect, useState } from "react";
import { splitDisplayModels, type DisplayRun } from "../../lib/benchmarks/display-results";

export default function Optimizer() {
  const [runs, setRuns] = useState<Array<DisplayRun & { measured: ReturnType<typeof splitDisplayModels>["measured"]; excluded: ReturnType<typeof splitDisplayModels>["excluded"] }>>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/results/summary.json", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => {
        const allRuns = Array.isArray(data.runs) ? data.runs.slice(-2) : [];
        setRuns(allRuns.map((run: DisplayRun) => ({
          ...run,
          ...splitDisplayModels(run.models ?? {}),
        })));
      })
      .catch(() => setRuns([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <main>
      <div className="eyebrow">Measured decision surface</div>
      <h1>Optimizer</h1>
      <p className="lede">The latest two real runs are compared below. Only completed model measurements enter the tables; provider errors and quota cutoffs are shown as availability notes, never as 0% intelligence.</p>
      {!loaded ? <p>Loading measured results…</p> : runs.length === 0 ? (
        <section className="panel"><h2>No measured runs</h2><p>Run the benchmark to populate real model accuracy and latency metrics.</p></section>
      ) : runs.map((run) => (
        <section className="panel" key={run.runId}>
          <h2>Run {run.runId} · measured models</h2>
          {run.measured.length === 0 ? <p>No completed model measurements in this run.</p> : (
            <div className="tablewrap"><table><thead><tr><th>Model</th><th>Accuracy</th><th>Mean latency</th><th>Median latency</th><th>P95 latency</th><th>Estimated cost</th><th>Per-task accuracy</th></tr></thead>
              <tbody>{run.measured.map((model) => <tr key={model.provider + ":" + model.model}>
                <td>{model.provider}:{model.model}</td><td>{(model.accuracy * 100).toFixed(1)}% ({model.passed}/{model.cases})</td>
                <td>{model.meanLatencyMs.toFixed(0)} ms</td><td>{model.medianLatencyMs === undefined ? "—" : model.medianLatencyMs.toFixed(0) + " ms"}</td>
                <td>{model.p95LatencyMs === undefined ? "—" : model.p95LatencyMs.toFixed(0) + " ms"}</td>
                <td>{model.estimatedCostUsd == null ? "—" : "$" + model.estimatedCostUsd.toFixed(6) + " (estimated)"}</td>
                <td>{model.byTask ? Object.entries(model.byTask).map(([task, value]) => <div key={task}>{task}: {(value.accuracy * 100).toFixed(1)}%</div>) : "—"}</td>
              </tr>)}</tbody></table></div>
          )}
          {run.excluded.length > 0 && <p className="small">Excluded from accuracy comparison: {run.excluded.map((model) => `${model.provider}:${model.model} — ${model.availabilityNote ?? model.availabilityStatus}`).join("; ")}.</p>}
        </section>
      ))}
    </main>
  );
}

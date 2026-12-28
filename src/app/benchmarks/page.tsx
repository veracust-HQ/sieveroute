import { BENCHMARK_CASES } from "../../lib/benchmarks/cases";
import { readMeasuredRuns } from "../../lib/benchmarks/read-results";

export default function Benchmarks() {
  const runs = readMeasuredRuns(2);
  return (
    <main>
      <div className="eyebrow">Verification suite</div>
      <h1>Benchmarks</h1>
      <p className="lede">The latest two recorded runs are shown below. Provider outages and quota cutoffs are labeled separately and excluded from model-accuracy tables.</p>
      {runs.length === 0 ? <section className="panel"><h2>No measured runs</h2><p>Run scripts/run-benchmark.ts to publish actual measurements.</p></section> : runs.map((run) => (
        <section className="panel" key={run.runId}>
          <h2>Run {run.runId}</h2>
          {run.measuredModels.length === 0 ? <p>No completed model measurements in this run.</p> : (
            <div className="tablewrap"><table><thead><tr><th>Model</th><th>Accuracy</th><th>Mean latency</th><th>Median</th><th>P95</th><th>Task accuracy</th></tr></thead>
              <tbody>{run.measuredModels.map((model) => <tr key={model.provider + ":" + model.model}>
                <td>{model.provider}:{model.model}</td><td>{(model.accuracy * 100).toFixed(1)}% ({model.passed}/{model.cases})</td>
                <td>{model.meanLatencyMs.toFixed(0)} ms</td><td>{model.medianLatencyMs === undefined ? "—" : model.medianLatencyMs.toFixed(0) + " ms"}</td>
                <td>{model.p95LatencyMs === undefined ? "—" : model.p95LatencyMs.toFixed(0) + " ms"}</td>
                <td>{model.byTask ? Object.entries(model.byTask).map(([task, value]) => <div key={task}>{task}: {(value.accuracy * 100).toFixed(1)}% ({value.passed}/{value.cases})</div>) : "—"}</td>
              </tr>)}</tbody></table></div>
          )}
          {run.excludedModels.length > 0 && <p className="small">Not scored: {run.excludedModels.map((model) => `${model.provider}:${model.model} — ${model.availabilityNote ?? model.availabilityStatus}`).join("; ")}.</p>}
        </section>
      ))}
      <p className="small">Task cases: {BENCHMARK_CASES.length} deterministic fixtures. Fixture definitions are not presented as model performance.</p>
      <div className="tablewrap"><table><thead><tr><th>Case</th><th>Task</th><th>Prompt</th></tr></thead><tbody>{BENCHMARK_CASES.map((benchmarkCase) => <tr key={benchmarkCase.id}><td><code>{benchmarkCase.id}</code></td><td>{benchmarkCase.taskId}</td><td>{benchmarkCase.prompt}</td></tr>)}</tbody></table></div>
    </main>
  );
}

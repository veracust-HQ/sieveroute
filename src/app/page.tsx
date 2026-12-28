import Link from "next/link";
import { readMeasuredRuns } from "../lib/benchmarks/read-results";

export default function Home() {
  const runs = readMeasuredRuns(2);
  return (
    <main>
      <div className="eyebrow">Deterministic model routing · v1</div>
      <h1>Route on evidence.<br />Not intuition.</h1>
      <p className="lede">Evaluate model outputs against executable task-specific graders and compare measured accuracy, latency, and estimated token cost.</p>
      <div className="row">
        <span className={"badge " + (runs.length ? "good" : "warn")}>{runs.length ? "Measured runs available" : "No measured runs yet"}</span>
        <span className="badge">Estimated cost only</span>
        <span className="badge">BYOK · stateless API</span>
      </div>
      {runs.length ? runs.map((run) => (
        <section className="panel" key={run.runId}>
          <h2>Measured run · {run.runId}</h2>
          {run.measuredModels.length ? (
            <div className="tablewrap"><table><thead><tr><th>Model</th><th>Accuracy</th><th>Mean latency</th><th>Median</th><th>P95</th></tr></thead>
              <tbody>{run.measuredModels.map((model) => <tr key={model.provider + ":" + model.model}>
                <td>{model.provider}:{model.model}</td><td>{(model.accuracy * 100).toFixed(1)}% ({model.passed}/{model.cases})</td>
                <td>{model.meanLatencyMs.toFixed(0)} ms</td><td>{model.medianLatencyMs === undefined ? "—" : model.medianLatencyMs.toFixed(0) + " ms"}</td>
                <td>{model.p95LatencyMs === undefined ? "—" : model.p95LatencyMs.toFixed(0) + " ms"}</td>
              </tr>)}</tbody></table></div>
          ) : <p>No completed model measurements in this run.</p>}
          {run.excludedModels.length > 0 && <p className="small">Excluded provider attempts: {run.excludedModels.map((model) => `${model.provider}:${model.model} — ${model.availabilityNote ?? model.availabilityStatus}`).join("; ")}. These are not scored as model accuracy.</p>}
        </section>
      )) : <section className="panel"><h2>No measured data yet</h2><p>Run scripts/run-benchmark.ts to publish actual model metrics. The dashboard reads public/results/summary.json automatically.</p></section>}
      <div className="grid">
        {[[ "Benchmarks", "Inspect deterministic cases and measured results.", "/benchmarks" ], [ "Optimizer", "Compare models using real task accuracy and latency.", "/optimizer" ], [ "Playground", "Run cases against live providers with your own key.", "/playground" ], [ "Export", "Download validated config and integration snippets.", "/export" ]].map(([title, description, href]) => (
          <section className="panel" key={title}><h2>{title}</h2><p>{description}</p><Link href={href}>Open {title.toLowerCase()} →</Link></section>
        ))}
      </div>
    </main>
  );
}

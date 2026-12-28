"use client";

import { useEffect, useMemo, useState } from "react";
import { BENCHMARK_CASES } from "../../lib/benchmarks/cases";
import { evaluateInvoiceJson } from "../../lib/evaluators/invoice-json";
import { evaluateSqlite } from "../../lib/evaluators/sql-sqlite";
import { evaluatePolicyTriage } from "../../lib/evaluators/policy-triage";

type Provider = "groq" | "gemini" | "mistral" | "huggingface" | "openrouter";
type Result = { provider: Provider; model: string; text: string; latencyMs: number; inputTokens?: number; outputTokens?: number; passed: boolean; errors: string[] };
const STORAGE_KEY = "sieveroute:byok";

function readStoredKey(): string {
  try { return sessionStorage.getItem(STORAGE_KEY) || ""; } catch { return ""; }
}
function writeStoredKey(value: string): void {
  try {
    if (value) sessionStorage.setItem(STORAGE_KEY, value);
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be disabled; the in-memory key still works for this page session.
  }
}

export default function Playground() {
  const [provider, setProvider] = useState<Provider>("mistral");
  const [models, setModels] = useState("mistral-small-latest\nmistral-large-latest");
  const [key, setKey] = useState("");
  const [caseId, setCaseId] = useState(BENCHMARK_CASES[0].id);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => setKey(readStoredKey()), []);
  const benchmarkCase = useMemo(() => BENCHMARK_CASES.find((item) => item.id === caseId)!, [caseId]);

  async function grade(text: string) {
    if (benchmarkCase.taskId === "invoice-json") return evaluateInvoiceJson(text, { id: benchmarkCase.id, input: benchmarkCase.prompt, expected: benchmarkCase.expected });
    if (benchmarkCase.taskId === "sql-sqlite") return evaluateSqlite(text, benchmarkCase.sqlCase);
    return evaluatePolicyTriage(text, benchmarkCase.policyCase);
  }

  async function run() {
    const chosen = models.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
    if (chosen.length < 2 || chosen.length > 3) {
      setErrors(["Enter exactly 2 or 3 model IDs, one per line."]);
      return;
    }
    setBusy(true);
    setErrors([]);
    setResults([]);
    writeStoredKey(key);
    const settled = await Promise.allSettled(chosen.map(async (model) => {
      const started = performance.now();
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider, model, apiKey: key, prompt: benchmarkCase.prompt }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Provider request failed");
      const evaluation = await grade(payload.text);
      return {
        provider, model, text: payload.text, latencyMs: Math.round(performance.now() - started),
        inputTokens: payload.inputTokens, outputTokens: payload.outputTokens,
        passed: evaluation.passed, errors: evaluation.errors,
      } as Result;
    }));
    const good: Result[] = [];
    const bad: string[] = [];
    settled.forEach((item, index) => {
      if (item.status === "fulfilled") good.push(item.value);
      else bad.push(chosen[index] + ": Request failed. Check the provider, model ID, or connection.");
    });
    setResults(good);
    setErrors(bad);
    setBusy(false);
  }

  return (
    <main>
      <div className="eyebrow">Live inference · BYOK · deterministic grading</div>
      <h1>Playground</h1>
      <p className="lede">Compare 2–3 allowlisted models concurrently against one ground-truth case. Responses are graded with the same deterministic evaluators as the benchmark suite.</p>
      <div className="grid">
        <section className="panel">
          <div className="field"><label>Provider</label><select value={provider} onChange={(event) => setProvider(event.target.value as Provider)}>{["groq", "gemini", "mistral", "huggingface", "openrouter"].map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="field"><label>Model IDs (2–3, one per line; only verified provider/model pairs are accepted)</label><textarea rows={4} value={models} onChange={(event) => setModels(event.target.value)} /></div>
          <div className="field"><label>API key</label><input type="password" autoComplete="off" value={key} onChange={(event) => setKey(event.target.value)} /></div>
          <div className="field"><label>Benchmark case</label><select value={caseId} onChange={(event) => setCaseId(event.target.value)}>{BENCHMARK_CASES.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.taskId}</option>)}</select></div>
          <div className="row"><button className="primary" disabled={busy || key.length < 8} onClick={run}>{busy ? "Comparing…" : "Compare models"}</button><button onClick={() => { setKey(""); writeStoredKey(""); }}>Clear saved key</button></div>
          {errors.map((error) => <p key={error} style={{ color: "var(--red)" }}>{error}</p>)}
        </section>
        <section className="panel">
          <h2>Comparison results</h2>
          {results.length === 0 ? <p className="muted">No live responses yet. Run a comparison to see graded outputs here.</p> : results.map((result) => (
            <article key={result.model} style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><strong>{result.model}</strong><span className={result.passed ? "badge" : "badge warn"}>{result.passed ? "PASS" : "FAIL"}</span></div>
              <div className="grid"><div><div className="stat">{result.latencyMs} ms</div><div className="small">Latency</div></div><div><div className="stat">{result.inputTokens ?? "—"}</div><div className="small">Input tokens</div></div><div><div className="stat">{result.outputTokens ?? "—"}</div><div className="small">Output tokens</div></div></div>
              {result.errors.length > 0 && <ul>{result.errors.map((error) => <li key={error}>{error}</li>)}</ul>}
              <details><summary>Response</summary><pre>{result.text}</pre></details>
            </article>
          ))}
        </section>
      </div>
      <section className="panel"><h2>Security boundary</h2><p>The BYOK key is held in page state and, when browser storage is available, in this tab’s sessionStorage under one fixed key. It is sent only in the HTTPS request body to /api/run; it is never placed in a URL or returned in a response. The server does not log request data, and provider errors are reduced to safe status messages.</p></section>
    </main>
  );
}

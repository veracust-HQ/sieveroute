# SieveRoute

Deterministic LLM evaluation and cascade routing—zero LLM-as-a-judge scores, raw transcripts committed.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/veracust-HQ/sieveroute/ci.yml?branch=main&label=CI)](https://github.com/veracust-HQ/sieveroute/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/demo-live-2ea44f)](https://sieveroute.vercel.app/)

**Official Kaggle Benchmark:** [SieveRoute v1.1 leaderboard](https://www.kaggle.com/benchmarks/veracust/sieveroute/versions/1) · [Kaggle notebook](https://www.kaggle.com/code/veracust/sieveroute)

**v1.1 Kaggle task coverage** (10 deterministic fixtures per task; 30 total):

| Task | Cases | Deterministic evaluation |
|---|---:|---|
| SQLite SQL | 10 | Execute read-only SQL against in-memory SQLite; require exact columns and ordered rows |
| Invoice | 10 | Validate exact invoice fields, line items, arithmetic, dates, and totals |
| Policy | 10 | Validate exact policy fields, urgency, refund eligibility, and escalation priority |

These are fixture counts and grader contracts, not model leaderboard scores. See the official Kaggle benchmark above for measured model results.

## 1. Measured Findings

**December 26, 2026 · 30 fixtures per model (N=30/model).** Each run contains 10 invoice, 10 SQL, and 10 policy cases. Pass counts are strict deterministic-gate results.

| Model | Invoice | SQL | Policy | Total | p50 (ms) | p95 (ms) | Output tokens | Est. $/1M calls |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `gpt-oss-20b` | 10/10 | 10/10 | 10/10 | 30/30 | 503.900 | 820.664 | 7,826 | $128 |
| `gpt-oss-120b` | 10/10 | 10/10 | 10/10 | 30/30 | 489.334 | 1,009.182 | 10,021 | Not priced |
| `gemini-3.5-flash-lite` | 9/10 | 10/10 | 8/10 | 27/30 | 837.992 | 4,375.576 | 2,292 | $233 |
| `gemini-3.1-flash-lite` | 6/10 | 10/10 | 7/10 | 23/30 | 1,135.471 | 44,999.884 | 2,104 | $138 |
| `qwen/qwen3.8-27b` | 9/10 | 10/10 | 0/10 | 19/30 | 212.896 | 528.485 | 2,387 | Not priced |

Latency percentiles are calculated over recorded requests. Estimated cost per million calls extrapolates each 30-request run's estimated cost; it is not a provider quote or invoice. Models without a verified price in the run artifact are marked **Not priced**, not zero.

**Availability exclusions:** `gemini-3.8-flash` hit a quota cutoff: 27/30 requests returned HTTP 429 and only three completed, so it is excluded from the healthy-model comparison. Both Mistral models returned HTTP 402/403 for all 30 requests and are also excluded. Provider errors are not scored as model answers.

Source artifacts: [Groq run JSON](public/results/2026-12-26T16-20-36-594Z.json) · [Gemini run JSON](public/results/2026-12-26T16-34-51-214Z.json) · [aggregated summary](public/results/summary.json).

## 2. Four Real Things That Inverted

- **Token unit price is not call cost.** `gemini-3.5-flash-lite` emitted 2,292 output tokens versus 7,826 for `gpt-oss-20b`, but estimated call cost was about **$233 vs $128 per million calls** under the recorded Dec 26 list prices. [Run and pricing data](public/results/2026-12-26T16-34-51-214Z.json) · [Groq baseline](public/results/2026-12-26T16-20-36-594Z.json).
- **Qwen split sharply by task and output contract.** It passed SQL **10/10** at **213 ms p50**, but strict policy JSON passed **0/10**: policy-shaped output wrapped in Markdown fences failed the raw-object gate. In [SUP-01](public/results/2026-12-26T16-20-36-594Z.json), the policy fields are correct, but the fenced response fails strict parsing in **156 ms**.
- **20B tied 120B on this suite.** Both scored **30/30**; `gpt-oss-20b` used **22% fewer output tokens** (7,826 vs 10,021). [Groq run JSON](public/results/2026-12-26T16-20-36-594Z.json).
- **Gemini 3.1 has a long tail.** `gemini-3.1-flash-lite` recorded a **45,000 ms p95** despite a 1,135 ms p50. [Gemini run JSON](public/results/2026-12-26T16-34-51-214Z.json).

## 3. Why Deterministic Gates

The evaluator checks outputs against task-specific contracts. It does not ask another model to grade them.

```text
Fixtures (30 cases)
  -> Provider Adapters
  -> Deterministic Gates (Zod + In-Memory SQLite WASM + Policy Rules)
  -> Pure-TS Pareto & Cascade Optimizer
  -> Validated JSON / TS / Python Export
```

## 4. Cascade Math

For model `i`, let `q_i` be the probability that its output passes the deterministic gate, and `c_i` its per-call cost. A sequential cascade advances only after a failed gate.

```text
q_i = P(model i passes its deterministic gate | cascade reaches i)

E[C] = c_1 + (1 - q_1)c_2
       + (1 - q_1)(1 - q_2)c_3 + ...

A_cascade = 1 - product_i(1 - q_i)
            (independence approximation)

Coverage = fixtures with >= 1 accepted cascade result
           / total fixtures
```

The product expression is an independence approximation, not a claim that model failures are independent. For correlated errors, measure cascade outcomes on the same fixtures.

## 5. Reproduce & Local Quickstart

Requires Node.js 22 and provider API keys for live provider runs.

```bash
git clone https://github.com/veracust-HQ/sieveroute.git
cd sieveroute
npm ci
npm test
npm run benchmark
```

Set the provider keys and optional `BENCHMARK_MODELS` in a local `.env.local` using [.env.example](.env.example). Keep credentials out of commits. Benchmark runs write timestamped raw transcripts and update result summaries under `public/results/`; inspect transcripts before publishing.


### Standalone benchmark CLI and v1.1 hard suite

The `sieveroute` executable runs the same deterministic benchmark runner. The default remains the original v1 suite; opt into the 30 adversarial v1.1 fixtures with:

```bash
npx sieveroute --suite v1.1
# or: npm run benchmark -- --suite v1.1
```

The v1.1 fixtures are versioned under `public/benchmarks/v1.1/` (10 SQL, 10 invoice, 10 policy). SQL fixtures execute against in-memory `sql.js` and assert exact result rows and columns. The manual GitHub Actions workflow exposes the same suite selector and defaults to v1.

### Local models (benchmark CLI only)

Start [Ollama](https://docs.ollama.com/api/openai-compatibility) with a model you already have, then use its exact tag:

```bash
BENCHMARK_MODELS=local:qwen3:8b npm run benchmark
```

The CLI sends the same cases to `http://127.0.0.1:11434/v1/chat/completions` without credentials or redirects. Set `LOCAL_OPENAI_BASE_URL=http://127.0.0.1:8080/v1` for another loopback HTTP server. The server must support OpenAI Chat Completions without authentication. Local inference costs are left unpriced.

To compare a hosted model in the same run, append its normal `provider:model` entry after a comma. Only the hosted target requires its provider key. Local models are unavailable to the browser and `/api/run`.

**BYOK privacy:** browser keys are held in `sessionStorage` for the tab session and sent only when a provider request is made. `/api/run` is stateless and the route does not log submitted keys. Do not paste credentials into issues or commit them.

## 6. Honest Limitations & v1.1 Roadmap

- **N=30 is small.** These fixtures are a reproducible test set, not a statistically representative sample of production traffic.
- **Top models hit a 30/30 ceiling on v1.** The current suite cannot distinguish models that all pass every included case.
- **Pricing is estimated list price.** Per-call estimates use recorded token counts and reference rates; the run artifacts carry a `verifiedDate` where a rate was checked. Prices, quotas, and provider model IDs can change.
- **Provider availability is separate from model quality.** Quota and payment errors are excluded from model accuracy comparisons.

**[v1.1 goals](#v11-roadmap):** 200+ hard cases, OpenAI and Anthropic runs, a CI drift monitor, and provider/model deprecation alerts.

### v1.1 roadmap

1. Expand the fixture set to 200+ adversarial, multi-step, and boundary cases.
2. Add reproducible OpenAI and Anthropic provider runs.
3. Add a CI drift monitor for deterministic evaluation changes.
4. Track provider/model deprecations and surface alerts before benchmark runs fail.

## 7. Contributing & License

See [CONTRIBUTING.md](CONTRIBUTING.md) for fixture proposals, local tests, and raw-transcript requirements. The project is licensed under the [MIT License](LICENSE).

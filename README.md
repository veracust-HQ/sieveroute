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

## 1. SieveRoute v1.1 — Kaggle Billing Telemetry

**December 31, 2026 – January 2, 2027 · N=10 per task, 30 total per full run.** These are Kaggle-measured strict deterministic-gate results, not GitHub Actions runs. Invoice, policy, and SQLite SQL are reported separately; extracted scores are shown only where strict output formatting reduced acceptance.

| Model / route | Invoice strict | Policy strict | SQLite SQL strict (extracted) | Total strict | Est. $/1M calls |
|---|---:|---:|---:|---:|---:|
| **Routed: Claude Haiku 5.5 (invoice + policy) → GPT-5.4 Nano (SQL)** | 10/10 | 10/10 | 10/10 | **30/30** | **~$141** ($0.0042162/run) |
| `anthropic/claude-sonnet-5-5@default` | 10/10 | 10/10 | 10/10 | **30/30** | ~$2,019 (14.4×) |
| `google/gemini-4-hydrogen` | 10/10 | 10/10 | 9/10 (9/10) | **29/30** | ~$4,124 (29.3×) |
| `openai/gpt-5.5-2026-04-23` | 10/10 | 10/10 | 9/10 (9/10) | **29/30** | ~$5,430 (38.6×) |
| `xai/grok-4.7` | 9/10 | 10/10 | 9/10 (9/10) | **28/30** | ~$4,464 (31.8×) |
| `openai/gpt-oss-120b` | 10/10 | 10/10 | 5/10 (9/10) | **25/30** | ~$141 ($0.0042219/run) |
| `anthropic/claude-haiku-5-5` | 10/10 | 10/10 | 4/10 (10/10) | **24/30** | ~$156 ($0.0046817/run) |
| `openai/gpt-5.4-nano-2026-03-17` | 6/10 | 5/10 | 10/10 (10/10) | **21/30** | ~$120 ($0.00360655/run) |
| `google/gemini-3.5-flash-lite` | 9/10 | 6/10 | 0/10 (9/10) | **15/30** | ~$304 ($0.0091305/run) |

**Interpretation and availability notes**

- Strict is the primary score. Parenthesized values are extracted/tolerant SQL passes; Markdown fences explain the strict/extracted gaps for GPT-OSS 120B (50%), Claude Haiku 5.5 (60%), and Gemini 3.5 Flash Lite (100%). The Gemini 3.5 SQL failure includes `sql-hard-02`.
- Gemini 4 Hydrogen and GPT-5.5 each missed `sql-hard-02`; Grok 4.7 missed `INV-H-002` and `sql-hard-03`. Grok's unusually high input count (~13.5K input tokens/task) is a proxy-overhead caveat, not a like-for-like prompt-token comparison.
- `google/gemini-3.8-flash` was invoice-only: 10/10 at ~$3,283/1M using pre-Jan-1 pricing (17.2× the routed cost); estimated ~$6,565/1M after the Jan 1 2× price increase. It is not included in the 30-case comparison.
- `moonshotai/kimi-k3.1-pro` returned HTTP 404 and is excluded from accuracy scoring.
- N=10 per task is a single-run telemetry snapshot, not a statistically representative sample. Per-case transcripts are not included where none were retained; aggregate artifacts below are explicitly labeled `source: "kaggle-measured"`.

Official sources: [Kaggle v1.1 benchmark](https://www.kaggle.com/benchmarks/veracust/sieveroute/versions/1) · [Kaggle notebook](https://www.kaggle.com/code/veracust/sieveroute).

Flagship aggregate artifacts: [Claude Sonnet 5.5](public/results/kaggle-v1.1-claude-sonnet-5-5.json) · [GPT-5.5](public/results/kaggle-v1.1-gpt-5-5.json) · [Gemini 4 Hydrogen](public/results/kaggle-v1.1-gemini-4-hydrogen.json) · [Grok 4.7](public/results/kaggle-v1.1-grok-4-7.json).

## 2. SieveRoute v1 — GitHub Actions Free-Tier Runs

**December 26, 2026 · 30 fixtures per model (N=10/task).** These GitHub Actions runs are a separate suite and are not combined with the Kaggle v1.1 results above. Pass counts are strict deterministic-gate results.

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

## 3. Four Real Things That Inverted

- **Token unit price is not call cost.** `gemini-3.5-flash-lite` emitted 2,292 output tokens versus 7,826 for `gpt-oss-20b`, but estimated call cost was about **$233 vs $128 per million calls** under the recorded Dec 26 list prices. [Run and pricing data](public/results/2026-12-26T16-34-51-214Z.json) · [Groq baseline](public/results/2026-12-26T16-20-36-594Z.json).
- **Qwen split sharply by task and output contract.** It passed SQL **10/10** at **213 ms p50**, but strict policy JSON passed **0/10**: policy-shaped output wrapped in Markdown fences failed the raw-object gate. In [SUP-01](public/results/2026-12-26T16-20-36-594Z.json), the policy fields are correct, but the fenced response fails strict parsing in **156 ms**.
- **20B tied 120B on this suite.** Both scored **30/30**; `gpt-oss-20b` used **22% fewer output tokens** (7,826 vs 10,021). [Groq run JSON](public/results/2026-12-26T16-20-36-594Z.json).
- **Gemini 3.1 has a long tail.** `gemini-3.1-flash-lite` recorded a **45,000 ms p95** despite a 1,135 ms p50. [Gemini run JSON](public/results/2026-12-26T16-34-51-214Z.json).

## 4. Why Deterministic Gates

The evaluator checks outputs against task-specific contracts. It does not ask another model to grade them.

```text
Fixtures (30 cases)
  -> Provider Adapters
  -> Deterministic Gates (Zod + In-Memory SQLite WASM + Policy Rules)
  -> Pure-TS Pareto & Cascade Optimizer
  -> Validated JSON / TS / Python Export
```

## 5. Cascade Math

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

## 6. Reproduce & Local Quickstart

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

## 7. Honest Limitations & Roadmap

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

## 8. Contributing & License

See [CONTRIBUTING.md](CONTRIBUTING.md) for fixture proposals, local tests, and raw-transcript requirements. The project is licensed under the [MIT License](LICENSE).

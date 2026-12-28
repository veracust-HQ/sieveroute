# SieveRoute

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE) [![Live app](https://img.shields.io/badge/live-sieveroute.vercel.app-0A7F5C)](https://sieveroute.vercel.app/)

**Evidence-first model routing:** deterministic task graders, measured latency, and transparent token economics.

Live: **[https://sieveroute.vercel.app/](https://sieveroute.vercel.app/)**

## Dec 26, 2026 · measured v1 results

30 deterministic cases per completed model (10 invoice JSON, 10 SQLite, 10 support-policy triage). Costs are reference-price estimates, not invoices.

| Provider / model | Strict pass | Mean latency | Output tokens | Est. cost / 1M calls |
|---|---:|---:|---:|---:|
| Groq · `openai/gpt-oss-20b` | **30/30** | 493 ms | 7,826 | **$128** |
| Groq · `openai/gpt-oss-120b` | **30/30** | 573 ms | 10,021 | Not priced |
| Gemini · `gemini-3.5-flash-lite` | **27/30** | 1,581 ms | 2,292 | **$233** |
| Gemini · `gemini-3.1-flash-lite` | **23/30** | 4,869 ms | 2,104 | $138 |
| Groq · `qwen/qwen3.8-27b` | **19/30** | 272 ms | 2,387 | Not priced |

*Availability exclusions:* `gemini-3.8-flash` hit a quota cutoff (27 provider errors, primarily HTTP 429; only 3 cases completed) and is not scored as a 0% model. Both Mistral models returned HTTP 402/403 for all 30 attempts and are excluded from accuracy comparisons. No provider error response is treated as a task answer.

## Four findings

1. **Fewer tokens did not mean lower cost.** `gemini-3.5-flash-lite` used 2,292 output tokens versus 7,826 for `gpt-oss-20b` (3.4× fewer), yet estimated about **$233 vs $128 per million calls** (1.8× more) at the verified Dec 26 reference rates.
2. **Qwen was fast and format-sensitive.** `qwen/qwen3.8-27b` passed SQLite **10/10** at a 213 ms median (2.4× faster than the 20B model’s 504 ms median). It failed strict JSON-only policy triage **10/10** because every otherwise policy-correct object was wrapped in Markdown fences; `SUP-01` is a clear example.
3. **The 20B model matched 120B.** Both scored **30/30**, while `gpt-oss-20b` used **22% fewer output tokens** (7,826 vs 10,021).
4. **v1 reached a 30/30 ceiling.** The two top Groq models tie on this suite; v1.1 should add harder, adversarial and multi-step cases rather than overstate the current benchmark’s resolution.

## Run it yourself / reproduce

Requires Node.js 22 and provider API keys. The browser Playground uses BYOK; CLI benchmark credentials belong in your local environment only.

```bash
git clone https://github.com/veracust-HQ/sieveroute.git
cd sieveroute
cp .env.example .env.local
# Add the provider keys and BENCHMARK_MODELS documented in .env.example
npm install
npm run typecheck
npm test
npm run build
npm run benchmark
```

A benchmark run writes timestamped transcripts, `latest.json`, and the measured-only `summary.json` under `public/results/`. Inspect transcripts before publishing: they contain prompts and model outputs. Never commit `.env.local` or credentials.

## Limitations

- v1 has only 30 deterministic cases; results are not statistically representative and can reward prompt- or format-specific behavior.
- Provider IDs, quotas, availability, and pricing change. Estimated per-million-call costs extrapolate one recorded 30-case run using published reference token rates; they are not billing forecasts.
- Provider errors and quota cutoffs are availability outcomes, not model-quality scores. Partial runs are excluded from the accuracy comparison when the run was cut off.
- BYOK keys necessarily transit the application server to reach the provider. The API is stateless, does not log credentials, bounds request size, and redacts a key if it appears in returned model text; client storage is tab-scoped sessionStorage.
- Playground results are not part of the published benchmark until a CLI run records them. Optimizer recommendations are limited by the suite and available measured data.

## Architecture

```mermaid
flowchart TD
 A[Task prompt] --> B[Provider adapter] --> C[Model response] --> D[Deterministic evaluator] --> E[Measured transcript] --> F[Pareto analysis] --> G[Cascade simulation]
 H[BYOK browser key] --> I[Stateless API] --> B
```

## License

MIT. See [LICENSE](LICENSE).

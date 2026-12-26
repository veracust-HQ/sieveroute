# SieveRoute

Deterministic evaluation and model routing. SieveRoute grades outputs against executable task-specific rules, then exposes trade-offs as a Pareto frontier or expected cascade metrics. It does not claim a model is better until a real run is recorded.

## Architecture

```mermaid
flowchart TD
 A[Task prompt] --> B[Provider adapter] --> C[Model response] --> D[Deterministic evaluator] --> E[Measured transcript] --> F[Pareto analysis] --> G[Cascade simulation]
 H[BYOK browser key] --> I[Stateless API] --> B
```

## Local run

```bash
cp .env.example .env.local
# Add provider keys and BENCHMARK_MODELS=provider:model,provider:model
npm install
npm run typecheck && npm test && npm run build
npm run benchmark
```

Benchmark runs write timestamped transcripts and a measured-only summary under `public/results/`. Never commit `.env.local` or credentials. Review transcripts before committing because they may contain prompts and model outputs.

## Evidence policy

- Every UI metric labeled Measured must be loaded from `public/results/`.
- Catalog pricing is labeled `estimated` and includes `lastVerified` and `source`.
- No accuracy/win-rate figures are seeded into the catalog.
- Empty state: **Not yet benchmarked — run scripts/run-benchmark.ts**.
- Optimizer presets are illustrative, never provider measurements.

## Limitations

The benchmark suite is small and deterministic, not statistically representative. Provider availability, quotas, IDs and prices change. BYOK keys are not persisted by the server, but necessarily transit the deployment during requests. Playground output is not a benchmark result until evaluated and recorded by the CLI.

MIT. See LICENSE.

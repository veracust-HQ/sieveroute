# Contributing

Contributions should improve deterministic coverage or make benchmark results easier to reproduce. Keep application logic and recorded benchmark data unchanged unless the pull request specifically concerns them.

## Add a benchmark case

1. Find the fixture file for the relevant task (invoice JSON, SQLite SQL, or support-policy triage).
2. Add one minimal, self-contained case with a stable unique ID.
3. Include the input, expected result, and the edge condition being tested. Prefer boundary cases, malformed-but-plausible inputs, ambiguous language, and adversarial formatting.
4. Make the expected result deterministic. For SQL, specify the expected query/result contract; for policy, state the exact expected decision and fields.
5. Add or update a test proving the evaluator accepts the intended answer and rejects the relevant failure mode.

For a proposal before implementation, use the [new benchmark case issue form](.github/ISSUE_TEMPLATE/new-benchmark-case.yml).

## Run checks

Use Node.js 22:

```bash
npm ci
npm test
npm run typecheck
npm run build
```

For a live provider benchmark, configure keys in a local `.env.local` (never commit it), then run:

```bash
npm run benchmark
```

## Submit a pull request

- Branch from `main`; keep each PR focused and describe the fixture, task contract, and failure mode.
- Include test coverage and the commands you ran.
- If a provider run is relevant, attach or commit its raw JSON transcript under `public/results/` so reviewers can inspect the prompt, raw output, latency, token counts, and deterministic evaluation.
- Remove secrets and private data before sharing transcripts. Never include API keys, personal data, or unredacted customer content.
- Do not edit existing benchmark results to make a case pass. Add a new run and explain any changed measurements.

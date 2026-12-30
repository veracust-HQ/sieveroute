# SieveRoute Kaggle Benchmarks

A self-contained Kaggle Benchmarks Python SDK (0.7.0+) adapter reproducing
SieveRoute's deterministic core: invoice JSON extraction, read-only SQLite
query evaluation, and support-policy triage.

- **Private data:** zero. The 30 embedded cases come from public benchmark fixtures.
- **License:** MIT.
- **Dependencies:** Kaggle's `kaggle_benchmarks` SDK plus Python standard library.
- **Network/API keys:** none required by the benchmark.

## Run

Open a Kaggle Benchmarks task notebook, paste/upload
`sieveroute_kaggle_benchmark.py`, select a model from the printed
`list(kbench.llms.keys())`, then uncomment its `.run(kbench.llms[...])`
example. Deterministic grader smoke tests run before any model calls.

Local syntax check:

```bash
python -m py_compile kaggle/sieveroute_kaggle_benchmark.py
```

For a public leaderboard, create/select these tasks in Kaggle Benchmarks, run
them against the desired models, then compose and publish a Community Benchmark
leaderboard in the Kaggle UI. Task code defines the tasks; leaderboard
composition/publication is a Kaggle platform action.

Source fixtures: `public/benchmarks/invoice-json.json`,
`public/benchmarks/sql-sqlite.json`, and
`public/benchmarks/policy-triage.json`. No web app or source benchmark file
is modified.

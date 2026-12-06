# UMBRA Ω — advanced workflow generation / takeover

User request: Add another 5,000 highly advanced workflows to the GitHub mobile Workflows screen in `reppiks490/umbra-sovereign-worlds`, preserving the previous 300 manual workflows and the original `unit.yml`.

- U0301–U5300 individually selectable GitHub Actions YAML, five tiers T4–T8, 25 algorithm families, ten metrics, twenty deterministic variants, 5,000 unique combinations.
- Code: `scripts/umbra_advanced_lab.mjs` (25 real synthetic algorithms), `scripts/generate_advanced_5000.py`, `scripts/validate_umbra_advanced_workflows.py`, `scripts/umbra_advanced_registry.json` + 20 shard files.
- CI: `.github/workflows/umbra-advanced-5000-ci.yml` validates static contracts and runs every case in 10 finite, independent batches. Manual `.github/workflows/umbra-advanced-5000-batch.yml` runs any 1/10 batches.
- No auto-run from 5,000 case definitions. Only newly introduced CI job automatically triggers on PRs and main path changes. Read-only, no secrets or side effects.
- Verification must read actual CI logs (aggregate ten shards, base Node tests and UI smoke), pinned to exact SHA. A test-only simulation fixture is used locally for protocol sanity; never claim it verifies the real engine.
- Release rules: preserve model semantics `AGENTS.md`, do not install MYRIAD as an integration, do not claim scientific truth or full intelligent agent training. Do not touch Icarus OMNIGENESIS.
- If workflow volume breaks GitHub UI or API, preserve the 5k registry and provide an alternative indexed batch-runner UX; do not falsify visibility claims.

## Issue #23 — placebo falsification, 2026-12-06

`placebo-falsification` used to evaluate `U(S,p.p1)` twice. Both calls returned the same memoised world, so the assertion compared repeated reads of one state and could not evidence independent replay.

- The case now runs one memoised read plus one cache-bypassing execution of the same seed, horizon and policy, applies the same civic, finite-metric, tick and dense-settlement checks to both, and fails with `PLACEBO_FALSIFICATION_DIVERGENCE` if the outcome digests differ.
- `run()` reports `uniqueWorldStates` (distinct cache keys) separately from `simulateCalls` (engine executions actually performed). For a placebo case these are 1 and 2; previously one execution served both reads.
- `run(r,{simulateFn})` exposes an injection point so the divergent path is exercised without changing the engine; `exact-replay` now uses the same counted, validated runner.
- Regression: `tests/advanced_lab.test.mjs` — deterministic control (2 calls, equal digests) and injected divergence (must throw).

```bash
node --test tests/advanced_lab.test.mjs   # 2/2 pass
node scripts/umbra_advanced_lab.mjs --id U1106 --out-dir /tmp/ev  # simulateCalls 2, equal digests
```

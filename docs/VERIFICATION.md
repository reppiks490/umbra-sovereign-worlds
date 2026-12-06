# UMBRA v5 — Verified testing record

## Observed local results, 2026-11-22 (America/Chicago)

- `node --test tests/*.test.mjs`: **31/31 passed, zero failures**. Includes seven Reality Court adversarial tests, seeded deterministic trajectories, conservation of civic transfer ledgers, scenario comparison invariants and bounded sensitivity experiments.
- `python tests/smoke.py`: **3/3 viewport tests passed**, widths 1440px, 390px, 768px. Each test exercises pause/step, rewind, settlement search, intervention, paired experiment, Reality Court and civic-network layer switching. Reported 0 JS errors and 0 horizontal overflow.
- Browser tests used inlined module code and a forced worker fallback because the sandbox blocks direct local network navigation; production ESM HTTP and worker availability are **not** asserted to have been tested.
- A public workflow is included under `.github/workflows/unit.yml`; it must run in GitHub Actions before the CI state can be called green.

## Issue #20 — Reality Court settlement density, 2026-12-06

`court.mjs` now reviews the settlement column before any resource check:

- `settlementDefect()` requires a real array of exactly `SITE_COUNT` own-index records; each must be a plain object with finite, nonnegative `p, food, water, energy, wealth, knowledge, infected, trait`.
- G01 (schema/topology), G02 (resources) and G03 (headcount) all fail on the same defect. A hole can no longer pass a `.length` or `.every` check, because `Array.prototype.every`/`reduce` skip holes; the review uses an indexed loop with `hasOwnProperty`.
- G07 fails, instead of degrading to `blocked`, when the settlement set is malformed. `runCourt` still returns structured rows rather than throwing: it throws only when the world is missing or carries an unsupported `ENGINE_VERSION`.
- Valid worlds are unchanged: the normal-world acceptance still reports 8 pass / 0 fail / 5 blocked, and bounded replay still reports `blocked` for `tick > replayLimit`.

Adversarial coverage added in `tests/court.test.mjs`: sparse hole, explicit `undefined`, `null`, missing field, non-finite field, and sparse with `tick > replayLimit`. Observed before the fix: 4 of the 6 new tests failed (G01 reported `pass` for holes; `undefined`/`null` threw `TypeError`).

```bash
node --test tests/court.test.mjs   # 13/13 pass
node --test tests/*.test.mjs       # 37/37 pass
```

## Explicit nonclaims

No paper trading, brokerage or cloud account integration. No empirical model calibration. No real-world predictive validity. No independent per-person LLM citizens. No automatic deployment to the owner's existing `chatgpt.site` website. No cryptographic signatures or external audit attestation.

## Reproduction

```bash
node --test tests/*.test.mjs
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

# UMBRA v5 — Verified testing record

## Observed local results, 2026-11-22 (America/Chicago)

- `node --test tests/*.test.mjs`: **31/31 passed, zero failures**. Includes seven Reality Court adversarial tests, seeded deterministic trajectories, conservation of civic transfer ledgers, scenario comparison invariants and bounded sensitivity experiments.
- `python tests/smoke.py`: **3/3 viewport tests passed**, widths 1440px, 390px, 768px. Each test exercises pause/step, rewind, settlement search, intervention, paired experiment, Reality Court and civic-network layer switching. Reported 0 JS errors and 0 horizontal overflow.
- Browser tests used inlined module code and a forced worker fallback because the sandbox blocks direct local network navigation; production ESM HTTP and worker availability are **not** asserted to have been tested.
- A public workflow is included under `.github/workflows/unit.yml`; it must run in GitHub Actions before the CI state can be called green.

## Explicit nonclaims

No paper trading, brokerage or cloud account integration. No empirical model calibration. No real-world predictive validity. No independent per-person LLM citizens. No automatic deployment to the owner's existing `chatgpt.site` website. No cryptographic signatures or external audit attestation.

## Reproduction

```bash
node --test tests/*.test.mjs
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

## UM-106 replay-bound integration — 2026-11-26

Parent c9c682db768dd35fca411dd5bdadcdad23cbb8df; UM-110 source bc1cf1ad727fc5de95851cb434fb5125307aa4da; native Windows Node v26.13.0. Exact 39 source/test/data blobs verified before execution. Full Node suite with --test-concurrency=1 --test-reporter=tap: RED 63/74 (11 replay regressions, exit 1, 4.359 s), GREEN 74/74 (0 skipped, exit 0, 4.609 s). RED log SHA256 38edb3ef01e24b174713607775a47b0549c052c653d099a2a706ea1023f19fae; GREEN 554529c30134d5cd73579ff82de852886b562210ddfbb2777f26b33ad8ebc130. Candidate Court Git blob 3ccd3a58e494ff622f38a8e76861c362b14a6baa; imported test blob 9f10ba48edd468e8820bcd84a77b75a0f92ecc7c. Initial Node 26 default reporter produced readable failures but failed TAP parsing; rerun explicitly selected TAP. No source-engine, civic, browser or workflow changes. These are native software tests, not browser, scientific or model qualification.

## UM-106 exact-replay integration — 2026-12-09

Local qualification used Node v24.22.3 on the existing PR #25 integration parent `f6778bc26fbf786ec0a3310d7721a320fcf3dafb`, with the exact advanced-script change from PR #51 head `f457eec7a73de531a43d2b3072fbe382eddab2c9`. Source blobs and scope are recorded in `docs/UM106_CORE_INTEGRATION_20261124.md`.

| Check | Observed result |
| --- | --- |
| Original full Node suite | 111/111 passed; zero failures/skips |
| Two new CLI tests before repair | 0/2 passed; both failed as intended |
| Integrated full Node suite | 113/113 passed; zero failures/skips |
| Original static workflow catalog | 300/300 definitions valid |
| Advanced static workflow catalog | 5,000/5,000 definitions valid; zero errors |
| Advanced registry schema | 5,000 cases valid |
| Registered exact-replay cases | 200/200 passed: U4301–U4500, ten metrics × twenty variants |
| Inline browser and HTTP-served Worker suites | Both blocked at browser startup; no application assertions ran |

The negative control wraps the actual simulator in a temporary copied fixture and changes only the second result's `towns[0].trait`. Before repair, the CLI exited 0 and emitted a passing receipt despite that difference. After repair it exits 1 with `Independent simulation mismatch` and emits no receipt. The companion test checks the honest receipt's two executions, equal full-state digests, retained sampled digests, and synthetic/authorization flags. Fixtures and output directories are cleaned in `finally` blocks.

All 200 exact-replay cases were selected from the checked-in registry and executed through the normal CLI with at most four processes. Every receipt reported one parameter key, two simulation executions, and equal full-state digests. This is execution coverage for those 200 cases; the static catalog checks do not establish execution of the other advanced methods.

The local browser launcher failed with `/usr/lib/chromium/chromium: not found`. The existing hosted workflow remains the gate for browser qualification and Node 22 verification on the eventual published commit. Historical browser records above do not substitute for that gate. Independent integration review is also pending.

Reproduction commands for the full unit suite, static checks and one registered CLI case:

```bash
node --test --test-reporter=tap tests/*.test.mjs
python3 scripts/validate_umbra_workflows.py
python3 scripts/validate_umbra_advanced_workflows.py
node scripts/umbra_advanced_lab.mjs --validate
node scripts/umbra_advanced_lab.mjs --id U4301 --out-dir advanced-evidence
```

The failing-first TAP log SHA-256 is `6f48e7c38fb3a0649b4f2678e5c3e3a98deb725c6edb67699d0fbc6561daecba`; the integrated 113-test TAP log SHA-256 is `43179d7581aea32022342bf3f9c48406e28e54b475df5b2059a32960a7e22925`. These identify the observed local logs, not signatures or scientific validation.

## UM-106 hosted browser compatibility — 2026-12-09

The first hosted run for exact-replay integration head `16d0cc697c6a7d96501166ca02e693c499cbc300` completed with twelve passing jobs and one failing browser job. [Browser job 148583082992 in run 48382237748](https://github.com/reppiks490/umbra-sovereign-worlds/actions/runs/48382237748/job/148583082992) ran on Ubuntu 26.04.1 and failed in Playwright's OS dependency installation: several font packages were unavailable, including `fonts-freefont-ttf` without an installation candidate. This failure preceded both browser scripts.

Only the browser runner changes to `ubuntu-24.04`. The unit runner stays on `ubuntu-latest`, and both scripts use Playwright's managed Chromium instead of a PATH-selected executable. Existing installation commands, gates, schedules, read-only permissions and job budgets are retained.

| Local check | Observed result |
| --- | --- |
| Revised CI contract before runner repair | 5/6 passed; browser runner expectation failed as intended |
| CI contract after repair | 6/6 passed |
| Complete Node v24.22.3 suite | 113/113 passed; zero failures/skips |
| Python syntax | Both smoke scripts compile |
| Browser-selection probe before repair | Both scripts invoked the deliberately failing PATH executable |
| Browser-selection probe after repair | Both scripts ignored the PATH executable and resolved the managed browser |
| Application browser assertions | Not run locally: the managed browser binary is absent |

The selection probe executes the actual scripts with an intentionally failing Chromium executable temporarily placed first on PATH. It verifies process selection, not browser-page behavior. Both repaired scripts reached Playwright's managed-browser lookup and reported its absent local binary. No browser or OS package was installed for this qualification. The existing hosted browser job must still pass on the repaired commit before viewport, served-module or Worker acceptance is established.

Reproduce the local code checks with `node --test --test-reporter=tap tests/ci-contract.test.mjs` and `node --test --test-reporter=tap tests/*.test.mjs`. The complete Node TAP log SHA-256 is `4efc14f1a8ed80b4365092226e86d720a68a0f44ab1a5c508bfe6384cd8ac468`. Prior local and hosted results remain tied to their recorded input commits.

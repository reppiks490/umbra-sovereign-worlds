import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {copyFileSync, cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const env = {...process.env, GITHUB_STEP_SUMMARY: ''};

test('exact replay receipt proves two independent full states', {timeout: 30000}, () => {
  const output = mkdtempSync(join(tmpdir(), 'umbra-exact-'));
  try {
    execFileSync(process.execPath, ['scripts/umbra_advanced_lab.mjs', '--id', 'U4301', '--out-dir', output], {cwd: root, timeout: 25000, env});
    const receipt = JSON.parse(readFileSync(join(output, 'U4301.json'), 'utf8'));
    assert.equal(receipt.method, 'exact-replay');
    const result = receipt.results;
    assert.equal(result.uniqueWorldStates, 1);
    assert.equal(result.simulationExecutions, 2);
    assert.equal(result.data.independentExecutions, 2);
    assert.match(result.data.firstStateDigest, /^[a-f0-9]{64}$/);
    assert.equal(result.data.firstStateDigest, result.data.secondStateDigest);
    assert.equal(result.data.first, result.data.second);
    assert.equal(result.data.pass, true);
    assert.equal(receipt.flags.independentRealWorldValidity, false);
    assert.equal(result.productionAuthorized, false);
    assert.equal(result.autoPromoted, false);
  } finally {
    rmSync(output, {recursive: true, force: true});
  }
});

test('exact replay CLI rejects divergence outside its sampled metrics', {timeout: 30000}, () => {
  const fixture = mkdtempSync(join(tmpdir(), 'umbra-exact-divergence-'));
  try {
    mkdirSync(join(fixture, 'scripts'));
    for (const path of ['society.mjs', 'court.mjs', 'scripts/umbra_advanced_lab.mjs', 'scripts/umbra_independent_replay.mjs', 'scripts/umbra_advanced_registry.json', 'scripts/advanced_registry']) {
      cpSync(join(root, path), join(fixture, path), {recursive: true});
    }
    copyFileSync(join(root, 'engine.mjs'), join(fixture, 'actual-engine.mjs'));
    // Execute the real simulator twice. Only the second returned world's existing
    // settlement trait changes; aggregates, civic validity and history length do not.
    writeFileSync(join(fixture, 'engine.mjs'), `
export * from './actual-engine.mjs';
import {simulate as actualSimulate} from './actual-engine.mjs';
import {writeFileSync} from 'node:fs';
let calls = 0;
export function simulate(...args) {
  const world = actualSimulate(...args);
  if (++calls === 2) {
    const before = world.towns[0].trait;
    if (!Number.isFinite(before)) throw Error('Expected a real settlement trait');
    world.towns[0].trait += 0.01;
    writeFileSync(new URL('./replay-fault.json', import.meta.url), JSON.stringify({calls, before, after: world.towns[0].trait}));
  }
  return world;
}
`);
    const output = join(fixture, 'evidence');
    const run = spawnSync(process.execPath, ['scripts/umbra_advanced_lab.mjs', '--id', 'U4301', '--out-dir', output], {cwd: fixture, timeout: 25000, encoding: 'utf8', env});
    assert.ifError(run.error);
    assert.equal(run.signal, null);
    const fault = JSON.parse(readFileSync(join(fixture, 'replay-fault.json'), 'utf8'));
    assert.equal(fault.calls, 2);
    assert.notEqual(fault.before, fault.after);
    assert.equal(run.status, 1, `Unsampled state divergence was accepted:\n${run.stdout}\n${run.stderr}`);
    assert.match(run.stderr, /Independent simulation mismatch/);
    assert.equal(existsSync(join(output, 'U4301.json')), false, 'Divergent full states must not produce a passing receipt');
  } finally {
    rmSync(fixture, {recursive: true, force: true});
  }
});

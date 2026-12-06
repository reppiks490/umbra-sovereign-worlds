import test from 'node:test';
import assert from 'node:assert/strict';
import {run} from '../scripts/umbra_advanced_lab.mjs';
import {simulate} from '../engine.mjs';

// Issue #23: placebo falsification must execute two independent simulations. The old
// implementation called U(S,p.p1) twice, and both calls returned the same memoised world,
// so it compared repeated reads instead of independent replay.
const CASE={id:'UTEST23',method:'placebo-falsification',metric:'population',seed:1234,steps:24,
 amplitude:.2,axis:'trade',otherAxis:'climate',variant:1};

test('placebo falsification executes two independent simulations for one parameter key',()=>{
 const result=run(CASE);
 assert.equal(result.verification.uniqueWorldStates,1,'one seed/horizon/policy key');
 assert.equal(result.verification.simulateCalls,2,'two engine simulations actually executed');
 assert.equal(result.verification.data.cacheBypassedSecondRun,true);
 assert.equal(result.verification.data.firstDigest,result.verification.data.secondDigest);
 assert.equal(result.verification.data.pass,true);
});

test('placebo falsification fails closed when injected simulations diverge',()=>{
 let calls=0;
 const divergent=(seed,policy,steps)=>{const w=simulate(seed,policy,steps);if(++calls===2)w.population+=1;return w;};
 assert.throws(()=>run(CASE,{simulateFn:divergent}),/PLACEBO_FALSIFICATION_DIVERGENCE/);
});

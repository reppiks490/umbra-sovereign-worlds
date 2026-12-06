i]port test from 'node:test';
import assert from 'node:assert/strict';
import * as lab from '../scripts/umbra_advanced_lab.mjs';
import {simulate} from '../engine.mjs';

// Issue #23: placebo falsification must execute two independent simulations. The old
// implementation called U(S,p.p1) twice, and both calls returned the same memoised world,
// so it compared repeated reads instead of independent replay.
const CASE={id:'UTEST23',method:'placebo-falsification',metric:'population',seed:1234,steps:24,
 amplitude:.2,axis:'trade',otherAxis:'climate',variant:1};

test('lab exposes a runner for the placebo path',()=>{
 assert.equal(typeof lab.run,'function','advanced lab must be importable and expose run()');
});

test('placebo falsification executes two independent simulations for one parameter key',()=>{
 const executed=[];
 const result=lab.run(CASE,{simulateFn:(seed,policy,steps)=>{executed.push([seed,steps]);return simulate(seed,policy,steps);}});
 assert.deepEqual(executed,[[CASE.seed,CASE.steps],[CASE.seed,CASE.steps]],'two executions of the identical design');
 assert.equal(result.verification.uniqueWorldStates,1,'one seed/horizon/policy key');
 assert.equal(result.verification.simulateCalls,2,'two engine simulations actually executed');
 const data=result.verification.data;
 assert.equal(data.cacheBypassedSecondRun,true);
 assert.deepEqual(data.sharedMutableState,[],'simulations must not share towns/society/series/events/trades/snapshots');
 assert.equal(data.firstDigest,data.secondDigest,'outcome digests must agree');
 assert.equal(data.firstStateDigest,data.secondStateDigest,'full-state digests must agree');
 assert.equal(data.difference,0);
 assert.equal(data.pass,true);
});

test('a shared-RNG run whose second execution differs is rejected as dependent',()=>{
 let draws=0;
 const sharedStream=(seed,policy,steps)=>{
  const w=simulate(seed,policy,steps);
  draws++;
  if(draws===2)w.population+=1;
  return w;
 };
 assert.throws(()=>lab.run(CASE,{simulateFn:sharedStream}),/PLACEBO_FALSIFICATION_DIVERGENCE/);
});

test('full-state divergence is rejected even when aggregate outcome digests agree',()=>{
 // town-level generation is absent from the outcome sample and from civic/metric/tick/
 // settlement checks, so only the full-state digest can detect this divergence.
 let calls=0;
 const hiddenDivergence=(seed,policy,steps)=>{
  const w=simulate(seed,policy,steps);
  if(++calls===2)w.towns[0].generation+=1;
  return w;
 };
 assert.throws(()=>lab.run(CASE,{simulateFn:hiddenDivergence}),/PLACEBO_FALSIFICATION_DIVERGENCE: full-state/);
});

test('a memoised simulateFn that returns the same simulation object is rejected',()=>{
 const cache=new Map();
 const memoised=(seed,policy,steps)=>{
  const key=`${seed}|${steps}`;
  if(!cache.has(key))cache.set(key,simulate(seed,policy,steps));
  return cache.get(key);
 };
 assert.throws(()=>lab.run(CASE,{simulateFn:memoised}),/PLACEBO_FALSIFICATION_DEPENDENCY: .*same simulation object/);
});

test('simulations that alias mutable state are rejected',()=>{
 let first;
 const aliased=(seed,policy,steps)=>{
  const w=simulate(seed,policy,steps);
  if(!first){first=w;return w;}
  w.towns=first.towns;
  return w;
 };
 assert.throws(()=>lab.run(CASE,{simulateFn:aliased}),/PLACEBO_FALSIFICATION_DEPENDENCY: .*share mutable state \(towns\)/);
});

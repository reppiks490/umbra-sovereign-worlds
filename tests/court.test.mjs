import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorld,simulate,DEFAULT_POLICY} from '../engine.mjs';
import {runCourt} from '../court.mjs';

test('court passes the eight engineering checks for a normal world and blocks real validation',()=>{
 const w=simulate(460,DEFAULT_POLICY,160);const finding=runCourt(w);
 assert.deepEqual(finding.counts,{pass:8,fail:0,blocked:5});
 assert.ok(finding.rows.some(x=>x.id==='G07'&&x.status==='pass'));
 assert.ok(finding.rows.every(x=>x.id.startsWith('V')?x.status==='blocked':true));
});
test('court catches a corrupted population ledger',()=>{
 const w=simulate(127,DEFAULT_POLICY,40);w.population+=6;
 const r=runCourt(w);assert.ok(r.rows.some(x=>x.id==='G03'&&x.status==='fail'));
});
test('court catches corruption of civic fiscal residual',()=>{
 const w=simulate(124,DEFAULT_POLICY,40);w.society.fiscalResidual=2;
 const r=runCourt(w);assert.ok(r.rows.some(x=>x.id==='G04'&&x.status==='fail'));
});
test('court catches corruption of civic food conservation',()=>{
 const w=simulate(19,DEFAULT_POLICY,45);w.society.foodResidual=.01;
 const r=runCourt(w);assert.ok(r.rows.some(x=>x.id==='G05'&&x.status==='fail'));
});
test('court catches corridor duplication',()=>{
 const w=simulate(11,DEFAULT_POLICY,60);w.society.corridors.push({...w.society.corridors[0]});
 const r=runCourt(w);assert.ok(r.rows.some(x=>x.id==='G06'&&x.status==='fail'));
});
test('court bounds computationally expensive replay without treating missing evidence as pass',()=>{
 const w=simulate(23,DEFAULT_POLICY,80);const r=runCourt(w,{replayLimit:50});
 assert.equal(r.rows.find(x=>x.id==='G07').status,'blocked');
 assert.equal(r.counts.fail,0);assert.equal(r.counts.blocked,6);
});
test('court catches manually corrupted settlement reserves and fails deterministic replay',()=>{
 const w=simulate(42,DEFAULT_POLICY,100);w.towns[0].water=-0.5;
 const r=runCourt(w);assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G07').status,'fail');
});

// Issue #20: a sparse settlement array keeps .length === SITE_COUNT, so a length check
// and Array.prototype.every/reduce (which both skip holes) can accept incomplete data.
test('court fails closed when a settlement record is a sparse-array hole',()=>{
 const w=simulate(77,DEFAULT_POLICY,60);
 const index=w.towns.findIndex(t=>t&&t.p===0);
 assert.ok(index>=0,'expected at least one uninhabited settlement to remove');
 delete w.towns[index];
 assert.equal(w.towns.length,42);
 const r=runCourt(w);
 assert.equal(r.rows.find(x=>x.id==='G01').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G03').status,'fail');
});
test('court fails closed for an explicitly undefined settlement record',()=>{
 const w=simulate(78,DEFAULT_POLICY,40);w.towns[4]=undefined;
 const r=runCourt(w);
 assert.equal(r.rows.find(x=>x.id==='G01').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G03').status,'fail');
});
test('court fails closed for a null settlement record',()=>{
 const w=simulate(79,DEFAULT_POLICY,40);w.towns[3]=null;
 const r=runCourt(w);
 assert.equal(r.rows.find(x=>x.id==='G01').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
});
test('court fails closed when a settlement resource field is missing',()=>{
 const w=simulate(81,DEFAULT_POLICY,40);delete w.towns[0].water;
 const r=runCourt(w);
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
});
test('court fails closed when a settlement resource field is non-finite',()=>{
 const w=simulate(82,DEFAULT_POLICY,40);w.towns[2].food=Infinity;
 const r=runCourt(w);
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
});
test('sparse settlements fail even when the replay budget is exceeded',()=>{
 const w=simulate(80,DEFAULT_POLICY,300);
 const index=w.towns.findIndex(t=>t&&t.p===0);
 assert.ok(index>=0,'expected at least one uninhabited settlement to remove');
 delete w.towns[index];
 const r=runCourt(w,{replayLimit:50});
 assert.equal(r.rows.find(x=>x.id==='G01').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G02').status,'fail');
 assert.equal(r.rows.find(x=>x.id==='G07').status,'fail');
});

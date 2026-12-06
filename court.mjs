/** Independent, on-demand self-checks. These are ENGINEERING checks, NOT model validation. */
import {createWorld,advanceWorld,pairedExperiment,noise,SITE_COUNT,ENGINE_VERSION} from './engine.mjs';
import {civicAudit} from './society.mjs';
const safe=x=>Number.isFinite(x)&&x>=0;
const round=x=>Math.round(x*1e6)/1e6;
const SETTLEMENT_FIELDS=['p','food','water','energy','wealth','knowledge','infected','trait'];
const isPlainRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
// Fail-closed settlement review. Array.prototype.every/reduce skip holes, so a sparse array can
// keep .length === SITE_COUNT while missing records. A hole, a non-plain record or a bad field
// is a defect for every check that depends on the settlement set.
const settlementDefect=towns=>{
 if(!Array.isArray(towns))return 'settlements are not an array';
 if(towns.length!==SITE_COUNT)return `expected ${SITE_COUNT} settlement records, found ${towns.length}`;
 for(let i=0;i<SITE_COUNT;i++){
  if(!Object.prototype.hasOwnProperty.call(towns,i))return `settlement record ${i} is a sparse-array hole`;
  const t=towns[i];
  if(!isPlainRecord(t))return `settlement record ${i} is not a plain object`;
  for(const key of SETTLEMENT_FIELDS)if(!safe(t[key]))return `settlement record ${i} field ${key} is not a finite nonnegative number`;
 }
 return null;
};
// Replay is only safe for a nonnegative integer turn and a caller-supplied nonnegative integer budget.
const validTurn=t=>Number.isSafeInteger(t)&&t>=0;
const summary=w=>JSON.stringify({version:w.engine,tick:w.tick,seed:w.seed,policy:w.policy,
 totals:[w.population,w.food,w.water,w.energy,w.knowledge,w.wealth,w.infected,round(w.carbon),round(w.biodiversity)],
 towns:w.towns.map(t=>[round(t.p),round(t.food),round(t.water),round(t.energy),round(t.wealth),round(t.knowledge),round(t.infected),round(t.trait)]),
 civic:[round(w.society.treasury),round(w.society.trust),w.society.elections,w.society.corridors.map(c=>[c.a,c.b,c.pact,round(c.relation)]),w.society.councils.map(c=>[c.faction,round(c.treasury),round(c.support)])]});
export function runCourt(world,{replayLimit=5000}={}){
 if(!world||world.engine!==ENGINE_VERSION)throw Error('Unsupported world');
 const rows=[];const check=(id,label,ok,evidence)=>rows.push({id,label,status:ok?'pass':'fail',evidence});
 const civic=civicAudit(world);
 const defect=settlementDefect(world.towns);
 const tickValid=validTurn(world.tick),limitValid=validTurn(replayLimit);
 const effectiveReplayLimit=limitValid?Math.min(replayLimit,5000):0;
 check('G01','World schema and coordinate topology',Array.isArray(world.sites)&&world.sites.length===SITE_COUNT&&Array.isArray(world.near)&&world.near.length===SITE_COUNT&&tickValid&&defect===null,
  defect?`Settlement review failed: ${defect}`:`${world.sites.length} regions / ${world.near.length} neighbor maps; turn ${tickValid?world.tick:'invalid'}`);
 check('G02','Nonnegative and finite settlement resources',defect===null,
  defect?`Settlement review failed: ${defect}`:'Every settlement is a dense plain record with finite nonnegative resources');
 check('G03','Civilization headcount reconciles',defect===null&&Number.isFinite(world.population)&&Math.abs(world.population-world.towns.reduce((a,t)=>a+t.p,0))<1e-6,
  defect?`Settlement review failed: ${defect}`:'Regional populations sum to world total');
 check('G04','Fiscal ledger remains balanced',civic.valid&&Math.abs(civic.fiscalResidual)<1e-5,
  `${civic.balancedEntries} double-entry records; residual ${civic.fiscalResidual}`);
 check('G05','Aid transfers preserve food units',civic.valid&&Math.abs(civic.foodResidual)<1e-5,
  `Civic food-transfer residual ${civic.foodResidual}`);
 check('G06','Diplomatic graph is structurally valid',civic.valid&&new Set(world.society.corridors.map(c=>`${c.a}:${c.b}`)).size===world.society.corridors.length,
  `${world.society.corridors.length} unique cross-settlement corridors`);
 // Recreate from seed and policy rather than trusting exported/saved states.
 if(defect!==null)rows.push({id:'G07',label:'Exact seed-based replay',status:'fail',evidence:`Settlement review failed: ${defect}`});
 else if(!tickValid)rows.push({id:'G07',label:'Exact seed-based replay',status:'blocked',evidence:'Invalid world tick prevents safe replay'});
 else if(!limitValid)rows.push({id:'G07',label:'Exact seed-based replay',status:'blocked',evidence:'Invalid replay limit'});
 else if(world.tick<=effectiveReplayLimit){const replay=advanceWorld(createWorld(world.seed,world.policy),world.tick);
  check('G07','Exact seed-based replay',summary(replay)===summary(world),`Two independent runs, ${world.tick} turns, exact canonical state comparison`);
 }else rows.push({id:'G07',label:'Exact seed-based replay',status:'blocked',evidence:`Replay limit ${effectiveReplayLimit} turns exceeded`});
 const seed=world.seed;const keyA=noise(seed,25,3,7),keyB=noise(seed,25,3,7);
 check('G08','Keyed exogenous signals reproduce',keyA===keyB,'Identical seed / time / region / channel produce identical draws');
 // Source access and data rights are absent. Do not promote uncalibrated outputs.
 for(const [id,label,evidence] of [
  ['V01','External scientific calibration','No external calibration dataset or fitted ecological mechanisms'],
  ['V02','Empirical causal validity','Policy forks identify only differences within the synthetic rules'],
  ['V03','Persistent shared-world authority','Local browser simulation; no authoritative durable backend'],
  ['V04','Real independent AI citizens','Aggregated settlements and councils, not person-level cognitive agents'],
  ['V05','Production-capable public deployment','This portable build has not been deployed or production-hardened']])
 rows.push({id,label,status:'blocked',evidence});
 const counts={pass:rows.filter(r=>r.status==='pass').length,fail:rows.filter(r=>r.status==='fail').length,blocked:rows.filter(r=>r.status==='blocked').length};
 return {engine:ENGINE_VERSION,seed,tick:world.tick,counts,rows,conclusion:counts.fail?'ENGINEERING VALIDATION FAILED':'ENGINEERING CHECKS ONLY; REAL-WORLD VALIDATION STILL BLOCKED'};
}

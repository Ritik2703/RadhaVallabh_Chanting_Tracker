import test from 'node:test';
import assert from 'node:assert/strict';

// Pure helper unit tests (mirrors src/lib.js & src/panchang.js logic)
const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const addDays=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
const wdi=t=>(new Date(t).getDay()+6)%7;

function calcStreak(rounds,dayTargets,now){
 const dm={};
 for(const r of rounds){const k=dkey(r.ts);dm[k]=(dm[k]||0)+1}
 const d0=sod(now),td=dm[dkey(d0)]||0,dt=(dayTargets&&dayTargets[wdi(now)])||1;
 let st=0,d=td>=dt?d0:addDays(d0,-1);
 while((dm[dkey(d)]||0)>=((dayTargets&&dayTargets[wdi(d)])||1)&&st<999){st++;d=addDays(d,-1)}
 return st;
}

function parseV1Import(v1Data,activeMantraId='rv'){
 if(!v1Data||typeof v1Data!=='object')return {rounds:[],patch:{}};
 const epoch=new Date('2026-01-01T00:00:00').getTime();
 const rawLog=Array.isArray(v1Data.log)?v1Data.log:[];
 const rounds=rawLog
  .filter(m=>typeof m==='number'&&isFinite(m)&&m>=0)
  .map((mins,idx)=>({id:`v1_${idx}`,ts:epoch+Math.round(mins*60000)+(idx%1000),m:activeMantraId,s:0}));
 const patch={};
 if(typeof v1Data.target==='number'&&v1Data.target>0)patch.target=v1Data.target;
 if(typeof v1Data.dtarget==='number'&&v1Data.dtarget>0)patch.dayTargets=Array(7).fill(v1Data.dtarget);
 return {rounds,patch};
}

test('calcStreak counts consecutive days meeting daily target',()=>{
 const now=new Date('2026-12-13T12:00:00').getTime();
 const dayTargets=Array(7).fill(2);
 const rounds=[
  {ts:new Date('2026-12-11T08:00:00').getTime()},
  {ts:new Date('2026-12-11T09:00:00').getTime()},
  {ts:new Date('2026-12-12T08:00:00').getTime()},
  {ts:new Date('2026-12-12T09:00:00').getTime()},
  {ts:new Date('2026-12-13T08:00:00').getTime()},
 ];
 // Today has 1/2, yesterday & day before had 2/2 -> streak is 2
 assert.equal(calcStreak(rounds,dayTargets,now),2);
 // Add 2nd round today -> streak becomes 3
 rounds.push({ts:new Date('2026-12-13T10:00:00').getTime()});
 assert.equal(calcStreak(rounds,dayTargets,now),3);
});

test('parseV1Import converts minutes since 2026-01-01 to timestamps',()=>{
 const res=parseV1Import({log:[0,60,1440],target:12,dtarget:108},'rv');
 assert.equal(res.rounds.length,3);
 assert.equal(res.patch.target,12);
 assert.equal(res.patch.dayTargets.length,7);
 assert.equal(res.patch.dayTargets[0],108);
 assert.equal(res.rounds[1].ts-res.rounds[0].ts,3600001); // 60 mins minus idx offset 1
});

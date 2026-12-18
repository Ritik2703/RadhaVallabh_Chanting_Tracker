import test from 'node:test';
import assert from 'node:assert/strict';
import {sod,dkey,addDays,calcStreak,calcBestStreak,parseV1Import,uid} from '../src/utils.js';
import {ekadashiList,getNextEkadashi} from '../src/panchang.js';

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

test('calcStreak counts consecutive days that met the daily target',()=>{
 const now=new Date('2026-12-13T12:00:00').getTime(),dt=Array(7).fill(2);
 const rounds=['2026-12-11T08:00:00','2026-12-11T09:00:00','2026-12-12T08:00:00','2026-12-12T09:00:00','2026-12-13T08:00:00'].map(x=>({ts:new Date(x).getTime()}));
 assert.equal(calcStreak(rounds,dt,now),2);
 rounds.push({ts:new Date('2026-12-13T10:00:00').getTime()});
 assert.equal(calcStreak(rounds,dt,now),3);
 assert.equal(calcBestStreak(rounds,dt),3);
});

test('parseV1Import creates uuid ids and converts minutes to timestamps',()=>{
 const r=parseV1Import({log:[0,60,1440],target:12,dtarget:108},'rv');
 assert.equal(r.rounds.length,3);
 assert.ok(r.rounds.every(x=>UUID.test(x.id)),'round ids must be uuids (Supabase column type)');
 assert.equal(r.patch.target,12);
 assert.deepEqual(r.patch.dayTargets,Array(7).fill(108));
});

test('parseV1Import maps v1 practices, notes and custom tasks',()=>{
 const r=parseV1Import({log:[],sd:{
  done:{'2026-12-1':{hcv:true,ashtayam:true,wake:true,daan:250}},
  notes:[{d:1,t:'satsang point'}],
  tasks:[{id:'wake',n:'x'},{id:'c1',n:'Tulsi seva',e:'🌿'}]}});
 assert.deepEqual(r.patch.log['2026-12-1'],{vani:true,seva:true,wake:true,daan:250});
 assert.ok(r.patch.notes[0].id,'imported notes need an id so one can be deleted alone');
 assert.deepEqual(r.patch.customTasks,[{id:'c1',n:'Tulsi seva',e:'🌿'}]);
});

test('ekadashi dates follow the tradition (Smarta vs Vaishnava)',()=>{
 const find=(list,name)=>list.find(e=>e[1]===name&&e[0].startsWith('2027-01'));
 assert.equal(find(ekadashiList('general'),'Saphala Ekadashi')[0],'2027-01-02');
 assert.equal(find(ekadashiList('rv'),'Saphala Ekadashi')[0],'2027-01-03');
 const n=getNextEkadashi(new Date('2026-12-14T10:00:00').getTime(),'rv');
 assert.equal(n.date,'2026-12-20');
 assert.equal(n.daysLeft,6);
});

test('uid returns a uuid',()=>assert.ok(UUID.test(uid())));

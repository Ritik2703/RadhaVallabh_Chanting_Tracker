// Pure helpers (no browser or React imports) so they can be unit-tested with plain Node.
export const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+Math.random().toString(16).slice(2);
export const sod=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
export const soh=t=>{const d=new Date(t);d.setMinutes(0,0,0);return +d};
export const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const addDays=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
export const mondayOf=t=>{const d=new Date(sod(t));d.setDate(d.getDate()-((d.getDay()+6)%7));return +d};
export const wdi=t=>(new Date(t).getDay()+6)%7;
export const countIn=(rs,a,b)=>{let c=0;for(const r of rs)if(r.ts>=a&&r.ts<b)c++;return c};

export function calcTotalBeads(rounds,mantras=[]){
 const map={};
 for(const m of mantras)map[m.id]=m.beads||108;
 let total=0;
 for(const r of rounds)total+=map[r.m]||108;
 return total;
}

export function calcStreak(rounds,dayTargets,now=Date.now()){
 const dm={};
 for(const r of rounds){const k=dkey(r.ts);dm[k]=(dm[k]||0)+1}
 const d0=sod(now),td=dm[dkey(d0)]||0,dt=(dayTargets&&dayTargets[wdi(now)])||1;
 let st=0,d=td>=dt?d0:addDays(d0,-1);
 while((dm[dkey(d)]||0)>=((dayTargets&&dayTargets[wdi(d)])||1)&&st<999){st++;d=addDays(d,-1)}
 return st;
}

export function calcBestStreak(rounds,dayTargets){
 const dm={};
 for(const r of rounds){const k=dkey(r.ts);dm[k]=(dm[k]||0)+1}
 if(!Object.keys(dm).length)return 0;
 let minTs=Infinity,maxTs=0;
 for(const r of rounds){if(r.ts<minTs)minTs=r.ts;if(r.ts>maxTs)maxTs=r.ts}
 let cur=0,best=0;
 for(let d=sod(minTs),end=sod(maxTs);d<=end;d=addDays(d,1)){
  const dt=(dayTargets&&dayTargets[wdi(d)])||1;
  if((dm[dkey(d)]||0)>=dt){cur++;if(cur>best)best=cur}else cur=0;
 }
 return best;
}


const V1_TASK_MAP={hcv:'vani',ashtayam:'seva'};
const V1_DEFAULT_TASKS=['wake','snan','jap','hcv','granth','satsang','nitya','ashtayam','daan'];
export function parseV1Import(v1Data,activeMantraId='rv'){
 if(!v1Data||typeof v1Data!=='object')return {rounds:[],patch:{}};
 const epoch=new Date('2026-01-01T00:00:00').getTime();
 const rawLog=Array.isArray(v1Data.log)?v1Data.log:[];
 const rounds=rawLog
  .filter(m=>typeof m==='number'&&isFinite(m)&&m>=0)
  .map((mins,idx)=>({id:uid(),ts:epoch+Math.round(mins*60000)+(idx%1000),m:activeMantraId,s:0}));
 const patch={};
 if(typeof v1Data.target==='number'&&v1Data.target>0)patch.target=v1Data.target;
 if(typeof v1Data.dtarget==='number'&&v1Data.dtarget>0)patch.dayTargets=Array(7).fill(v1Data.dtarget);
 const sd=v1Data.sd;
 if(sd&&typeof sd==='object'){
  // v1 stored the per-day practice checks in sd.done (older builds may use sd.log)
  const done=sd.done||sd.log;
  if(done&&typeof done==='object'){
   const log={};
   for(const day of Object.keys(done)){const o={};for(const k of Object.keys(done[day]||{}))o[V1_TASK_MAP[k]||k]=done[day][k];log[day]=o}
   patch.log=log;
  }
  if(Array.isArray(sd.notes))patch.notes=sd.notes.filter(n=>n&&n.t).map(n=>({id:n.id||uid(),d:n.d||Date.now(),t:n.t}));
  if(Array.isArray(sd.tasks))patch.customTasks=sd.tasks.filter(t=>t&&t.id&&t.n&&!V1_DEFAULT_TASKS.includes(t.id)).map(t=>({id:t.id,n:t.n,e:t.e||'✨'}));
 }
 return {rounds,patch};
}

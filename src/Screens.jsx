import {useMemo,useState} from 'react';
import {motion} from 'framer-motion';
import {useStore,useT,useNow,countIn,sod,addDays,dkey,wdi,mondayOf,uid,ASHTAYAM,calcStreak,calcBestStreak,getTradition,toast} from './lib.js';
import {Ring} from './ui.jsx';
import {getNextEkadashi,isoDate} from './panchang.js';

export function Sadhana(){
 const s=useStore(),t=useT(),now=useNow(60000);
 const tr=getTradition(s.profile.sampradaya);
 const showEk=s.profile.showEkadashi??tr.showEkadashi;
 const showAsh=s.profile.showAshtayam??tr.showAshtayam;

 const [sub,setSub]=useState('daily');
 const [nt,setNt]=useState('');
 const [nw,setNw]=useState('');
 const [gr,setGr]=useState({title:'',total:100});
 const [sl,setSl]=useState({speaker:'',topic:'',mins:'30'});

 const isHi=s.profile.lang==='hi';
 const done=(id,ts)=>id==='jap'?countIn(s.rounds,sod(ts),sod(ts)+864e5)>=s.dayTargets[wdi(ts)]:!!(s.log[dkey(ts)]||{})[id];
 const streak=id=>{let d=sod(now),c=0;if(!done(id,d))d=addDays(d,-1);while(done(id,d)&&c<500){c++;d=addDays(d,-1)}return c};

 const day=dkey(now),o=s.log[day]||{},n=s.tasks.filter(k=>done(k.id,now)).length,N=s.tasks.length;
 const tog=id=>{
  if(id==='jap')return;
  const l={...s.log},x={...(l[day]||{})};
  if(x[id])delete x[id];else x[id]=true;
  if(id==='daan'&&!x.daan)delete x.daan;
  l[day]=x;
  s.patch({log:l});
 };
 const daan=v=>{
  const l={...s.log},x={...(l[day]||{})};
  if(v>0)x.daan=v;else delete x.daan;
  l[day]=x;
  s.patch({log:l});
 };

 const curMonthPrefix=new Date(now).getFullYear()+'-'+(new Date(now).getMonth()+1)+'-';
 const monthDaan=Object.entries(s.log||{}).reduce((sum,[k,val])=>{
  if(k.startsWith(curMonthPrefix)&&typeof val?.daan==='number')return sum+val.daan;
  return sum;
 },0);

 const wakeTime=(s.wakeLog||{})[day]||'';
 const isBrahma=wakeTime&&wakeTime<='05:30';

 const ek=showEk?getNextEkadashi(now,s.profile.sampradaya):null;
 const todayIso=isoDate(now);
 const ekDone=!!(s.ekadashiLog||{})[todayIso];

 const ashToday=(s.ashtayam||{})[day]||{};
 const ashDoneCount=ASHTAYAM.filter(a=>ashToday[a.id]).length;

 const tabs=[['daily',t('daily')],['granth',t('granth')],...(showAsh?[['ashtayam',t('ashtayam')]]:[]),['satsang',t('satsang')]];
 const activeSub=sub==='ashtayam'&&!showAsh?'daily':sub;

 return (
  <>
   <div className="top">
    <div><div className="hi">{tr.icon} {t('sadhana')}</div><div className="sub">{n}/{N} {t('daily').toLowerCase()}</div></div>
   </div>

   <div className="seg" style={{marginBottom:14}}>
    {tabs.map(([id,lbl])=>(
     <button key={id} className={activeSub===id?'on':''} onClick={()=>setSub(id)}>{lbl}</button>
    ))}
   </div>

   {activeSub==='daily'&&(
    <div className="two">
     <div>
      <div className="card" style={{textAlign:'center'}}>
       <Ring v={n} max={N} size={186} stroke={14} done={n===N&&N>0}>
        <div className="big" style={{fontSize:50}}>{n}</div>
        <div className="sub">/ {N}</div>
       </Ring>
      </div>

      {ek&&(ek.daysLeft<=3)&&(
       <div className="card ek-card">
        <div className="row" style={{alignItems:'center',justifyContent:'space-between'}}>
         <div>
          <div className="h" style={{marginBottom:4,color:'var(--gold)'}}>🌙 {ek.isToday?t('ekadashiToday'):t('ekadashiNext')}</div>
          <div style={{fontWeight:700}}>{isHi?ek.hi:ek.en}</div>
          <div className="sub">{ek.date} · {ek.parana}</div>
         </div>
         {ek.isToday&&(
          <button className={'chip'+(ekDone?' on':'')} style={{flex:'none'}} onClick={()=>s.patch(st=>({ekadashiLog:{...(st.ekadashiLog||{}),[todayIso]:!ekDone}}))}>
           {ekDone?'✓ '+t('ekadashiVrat'):t('ekadashiVrat')}
          </button>
         )}
        </div>
       </div>
      )}

      <div className="card">
       <div className="row" style={{alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
        <div className="h" style={{margin:0}}>{t('wakeLog')}</div>
        {isBrahma&&<span className="badge-ok">🌅 {t('brahmaBadge')}</span>}
       </div>
       <input
        className="in"
        type="time"
        style={{marginBottom:0}}
        value={wakeTime}
        onChange={e=>s.patch(st=>({wakeLog:{...(st.wakeLog||{}),[day]:e.target.value}}))}
       />
      </div>

      <div className="card">
       <div className="row" style={{alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
        <div className="h" style={{margin:0}}>{t('daanPh')}</div>
        <div className="sub">{t('monthDaan')}: <b>₹{monthDaan.toLocaleString()}</b></div>
       </div>
       <input
        className="in"
        type="number"
        min="0"
        placeholder="0"
        style={{marginBottom:0}}
        defaultValue={typeof o.daan==='number'?o.daan:''}
        onBlur={e=>daan(parseFloat(e.target.value))}
       />
      </div>
     </div>

     <div>
      <div className="card">
       {s.tasks.map(k=>{
        const d=done(k.id,now);
        return (
         <motion.div whileTap={{scale:.98}} key={k.id} className={'task'+(d?' dn':'')} onClick={()=>tog(k.id)}>
          <div className="ck">{d?'✓':''}</div>
          <div style={{flex:1}}>
           <div>{k.e} {k.n}</div>
           <div className="sub">
            {[6,5,4,3,2,1,0].map(i=><span key={i} className={'dot'+(done(k.id,addDays(sod(now),-i))?' on':'')}/>)} 🔥 {streak(k.id)}
           </div>
          </div>
          {!['wake','snan','jap','vani','granth','satsang','nitya','seva','daan'].includes(k.id)&&(
           <span role="button" tabIndex={0} aria-label="Remove practice" className="sub" onClick={e=>{e.stopPropagation();s.patch({tasks:s.tasks.filter(x=>x.id!==k.id)})}}>✕</span>
          )}
         </motion.div>
        );
       })}
       <div className="row" style={{marginTop:10}}>
        <input className="in" style={{margin:0,flex:3}} placeholder={t('addTask')} value={nw} onChange={e=>setNw(e.target.value)}/>
        <button className="btn" style={{flex:1}} onClick={()=>{if(nw.trim()){s.patch({tasks:[...s.tasks,{id:uid(),n:nw.trim(),e:'✨'}]});setNw('')}}}>+</button>
       </div>
      </div>
     </div>
    </div>
   )}

   {activeSub==='granth'&&(
    <div className="two">
     <div className="card">
      <div className="h">{t('addGranth')}</div>
      <input className="in" placeholder={t('granthTitle')} value={gr.title} onChange={e=>setGr({...gr,title:e.target.value})}/>
      <div className="row">
       <div><div className="sub">{t('totPage')}</div><input className="in" type="number" min="1" value={gr.total} onChange={e=>setGr({...gr,total:Math.max(1,+e.target.value||1)})}/></div>
       <div style={{display:'flex',alignItems:'flex-end',paddingBottom:10}}>
        <button className="btn" style={{width:'100%'}} onClick={()=>{
         if(!gr.title.trim())return;
         s.patch(st=>({granths:[...(st.granths||[]),{id:uid(),title:gr.title.trim(),current:0,total:gr.total,note:'',updatedAt:Date.now()}]}));
         setGr({title:'',total:100});
        }}>+ {t('save')}</button>
       </div>
      </div>
     </div>
     <div>
      {(s.granths||[]).map(g=>{
       const pct=Math.min(100,Math.round((g.current/Math.max(1,g.total))*100));
       const upd=p=>s.patch(st=>({granths:(st.granths||[]).map(x=>x.id===g.id?{...x,...p,updatedAt:Date.now()}:x)}));
       return (
        <div key={g.id} className="card">
         <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
          <b>📖 {g.title}</b>
          <span className="sub">{g.current}/{g.total} ({pct}%) <span role="button" tabIndex={0} aria-label="Remove" style={{cursor:'pointer',marginLeft:8}} onClick={()=>s.patch(st=>({granths:st.granths.filter(x=>x.id!==g.id)}))}>✕</span></span>
         </div>
         <div className="bar" style={{margin:'10px 0'}}><i style={{width:pct+'%'}}/></div>
         <div className="row" style={{alignItems:'center'}}>
          <button className="chip" style={{flex:'none'}} onClick={()=>upd({current:Math.max(0,g.current-1)})}>-1</button>
          <input className="in" style={{margin:0,textAlign:'center'}} type="number" min="0" max={g.total} value={g.current} onChange={e=>upd({current:Math.max(0,Math.min(g.total,+e.target.value||0))})}/>
          <button className="chip on" style={{flex:'none'}} onClick={()=>upd({current:Math.min(g.total,g.current+1)})}>+1</button>
         </div>
         <input className="in" style={{marginTop:10,marginBottom:0,fontSize:13}} placeholder="Bookmark / Chapter / Verse note…" value={g.note||''} onChange={e=>upd({note:e.target.value})}/>
        </div>
       );
      })}
     </div>
    </div>
   )}

   {activeSub==='ashtayam'&&(
    <div className="card">
     <div className="row" style={{justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
      <div className="h" style={{margin:0}}>🪷 {t('ashtayam')}</div>
      <div className="sub"><b>{ashDoneCount}/8</b></div>
     </div>
     <div className="bar" style={{marginBottom:14}}><i style={{width:(ashDoneCount/8*100)+'%',background:'var(--ok)'}}/></div>
     <div className="two">
      {ASHTAYAM.map(a=>{
       const ok=!!ashToday[a.id];
       return (
        <motion.div
         key={a.id}
         whileTap={{scale:.98}}
         className={'task'+(ok?' dn':'')}
         style={{borderBottom:'1px solid var(--bd)',padding:'10px 6px'}}
         onClick={()=>s.patch(st=>({ashtayam:{...(st.ashtayam||{}),[day]:{...((st.ashtayam||{})[day]||{}),[a.id]:!ok}}}))}
        >
         <div className="ck">{ok?'✓':''}</div>
         <div style={{flex:1}}>
          <div style={{fontWeight:600}}>{a.e} {isHi?a.hi:a.en}</div>
          <div className="sub">{a.time}</div>
         </div>
        </motion.div>
       );
      })}
     </div>
    </div>
   )}

   {activeSub==='satsang'&&(
    <div className="two">
     <div className="card">
      <div className="h">🎧 {t('addSatsang')}</div>
      <input className="in" placeholder={t('satsangSpeaker')} value={sl.speaker} onChange={e=>setSl({...sl,speaker:e.target.value})}/>
      <input className="in" placeholder={t('satsangTopic')} value={sl.topic} onChange={e=>setSl({...sl,topic:e.target.value})}/>
      <div className="row">
       <input className="in" style={{margin:0}} type="number" min="1" placeholder={t('satsangMins')} value={sl.mins} onChange={e=>setSl({...sl,mins:e.target.value})}/>
       <button className="btn" onClick={()=>{
        if(!sl.speaker.trim()&&!sl.topic.trim())return;
        s.patch(st=>({satsangLog:[{id:uid(),d:Date.now(),speaker:sl.speaker.trim(),topic:sl.topic.trim(),mins:+sl.mins||0},...(st.satsangLog||[])]}));
        setSl({speaker:'',topic:'',mins:'30'});
       }}>+ {t('save')}</button>
      </div>
      {(s.satsangLog||[]).map(x=>(
       <div key={x.id} style={{padding:'10px 0',borderTop:'1px solid var(--bd)',marginTop:10,fontSize:14}}>
        <div className="sub">{new Date(x.d).toLocaleDateString()} · {x.mins} min <span role="button" tabIndex={0} aria-label="Remove" style={{float:'right',cursor:'pointer'}} onClick={()=>s.patch(st=>({satsangLog:st.satsangLog.filter(y=>y.id!==x.id)}))}>✕</span></div>
        <div><b>{x.speaker}</b>{x.topic?` — ${x.topic}`:''}</div>
       </div>
      ))}
     </div>

     <div className="card">
      <div className="h">📝 {t('notes')}</div>
      <textarea className="in" rows="3" placeholder={t('notesPh')} value={nt} onChange={e=>setNt(e.target.value)}/>
      <button className="btn" onClick={()=>{if(nt.trim()){s.patch({notes:[{id:uid(),d:Date.now(),t:nt.trim()},...s.notes]});setNt('')}}}>{t('save')}</button>
      {s.notes.map(x=>(
       <div key={x.id} style={{padding:'12px 0',borderTop:'1px solid var(--bd)',fontSize:14,whiteSpace:'pre-wrap'}}>
        <div className="sub">{new Date(x.d).toLocaleDateString()} <span role="button" tabIndex={0} aria-label="Remove" style={{float:'right',cursor:'pointer'}} onClick={()=>s.patch({notes:s.notes.filter(y=>y.id!==x.id)})}>✕</span></div>
        {x.t}
       </div>
      ))}
     </div>
    </div>
   )}
  </>
 );
}

const tierColor=['#19e3c4','#ffc23d','#ff3d81'];

export function Insights(){
 const s=useStore(),t=useT(),now=useNow(60000);
 const D=useMemo(()=>{
  const d0=sod(now),dm={},hrs=Array(24).fill(0),wd=Array(7).fill(0),from=addDays(d0,-27),byM={};
  s.rounds.forEach(r=>{
   dm[dkey(r.ts)]=(dm[dkey(r.ts)]||0)+1;
   byM[r.m||'rv']=(byM[r.m||'rv']||0)+1;
   if(r.ts>=from){hrs[new Date(r.ts).getHours()]++;wd[wdi(r.ts)]++}
  });
  const days=[...Array(14)].map((_,i)=>{const d=addDays(d0,i-13);return[d,dm[dkey(d)]||0]});
  const hi=[];for(let h=s.wake;h<s.sleep;h++)hi.push(h);
  const ha=hi.map(h=>hrs[h]/28),srt=[...ha].sort((a,b)=>b-a),k=Math.max(1,Math.ceil(hi.length/3));
  const tier=v=>v>=srt[k-1]&&v>0?0:v<=srt[hi.length-k]?2:1;
  const st=addDays(mondayOf(now),-25*7),cells=[];
  for(let w=0;w<26;w++)for(let r=0;r<7;r++){const d=addDays(st,w*7+r);cells.push(d>now?null:dm[dkey(d)]||0)}
  const activeDays=Object.keys(dm).length||1;
  return{dm,days,hi,ha,tier,wd,cells,byM,activeDays,peak:hi.filter((h,i)=>tier(ha[i])===0&&ha[i]>0),low:hi.filter((h,i)=>tier(ha[i])===2)};
 },[s.rounds.length,s.wake,s.sleep,now>>16]);

 const d0=sod(now),c=(a,b)=>countIn(s.rounds,a,b),mon=new Date(now);
 const mo=c(new Date(mon.getFullYear(),mon.getMonth(),1).getTime(),now+1);
 const todayC=c(d0,d0+864e5),weekC=c(mondayOf(now),now+1);
 const curStreak=calcStreak(s.rounds,s.dayTargets,now),bestStreak=calcBestStreak(s.rounds,s.dayTargets);
 const avg=Math.round((s.rounds.length/D.activeDays)*10)/10;
 const mx=Math.max(1,...D.days.map(x=>x[1]),s.dayTargets[wdi(now)]),hx=Math.max(.1,...D.ha),dx=Math.max(1,...D.wd);
 const hl=h=>(h%12||12)+(h<12?'a':'p');

 const downloadShareCard=()=>{
  const cv=document.createElement('canvas');
  cv.width=900;cv.height=520;
  const ctx=cv.getContext('2d');
  const g=ctx.createLinearGradient(0,0,900,520);
  g.addColorStop(0,'#120a2e');g.addColorStop(1,'#2b0f55');
  ctx.fillStyle=g;ctx.fillRect(0,0,900,520);
  ctx.fillStyle='rgba(255,122,24,0.18)';ctx.beginPath();ctx.arc(140,100,200,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(255,61,129,0.18)';ctx.beginPath();ctx.arc(780,420,220,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffc23d';ctx.font='bold 28px sans-serif';
  ctx.fillText('✨ Jaap & Practice'+(s.profile.name?` · ${s.profile.name}`:''),56,78);
  const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0];
  if(m){ctx.fillStyle='#ffe29a';ctx.font='34px serif';ctx.fillText(m.text,56,140)}
  const stats=[[t('today'),String(todayC)],[t('week'),String(weekC)],[t('streak'),`🔥 ${curStreak}`],[t('life'),String(s.rounds.length)]];
  stats.forEach(([lbl,val],i)=>{
   const x=56+i*205,y=210;
   ctx.fillStyle='rgba(255,255,255,0.08)';ctx.fillRect(x,y,185,150);
   ctx.fillStyle='#bba8dc';ctx.font='bold 16px sans-serif';ctx.fillText(lbl.toUpperCase(),x+20,y+44);
   ctx.fillStyle='#fff6e8';ctx.font='bold 42px sans-serif';ctx.fillText(val,x+20,y+108);
  });
  ctx.fillStyle='#bba8dc';ctx.font='18px sans-serif';
  ctx.fillText(new Date(now).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · chantingtracker.netlify.app',56,455);
  const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='sadhana-card.png';a.click();
  toast('✓ '+t('shareCard'));
 };

 return (
  <>
   <div className="top">
    <div className="hi">📊 {t('insights')}</div>
    <button className="chip" onClick={downloadShareCard}>🖼 {t('shareCard')}</button>
   </div>

   <div className="card row">
    {[[t('today'),todayC],[t('week'),weekC],[t('month'),mo],[t('life'),s.rounds.length]].map(([n,v])=>(
     <div className="stat" key={n}><div className="h">{n}</div><b>{v}</b></div>
    ))}
   </div>

   <div className="row" style={{marginBottom:14}}>
    <div className="card stat" style={{margin:0}}><div className="h">🔥 {t('streak')}</div><b>{curStreak}</b></div>
    <div className="card stat" style={{margin:0}}><div className="h">🏆 {t('bestStreak')}</div><b>{bestStreak}</b></div>
    <div className="card stat" style={{margin:0}}><div className="h">📈 {t('dailyAvg')}</div><b>{avg}</b></div>
   </div>

   <div className="two">
    <div className="card">
     <div className="h">{t('days14')}</div>
     <div className="bars">
      {D.days.map(([d,v],i)=>(
       <motion.div
        key={d}
        title={`${new Date(d).toLocaleDateString()}: ${v}`}
        initial={{height:0}}
        animate={{height:v/mx*130}}
        transition={{delay:i*.025}}
        style={{background:v>=s.dayTargets[wdi(d)]?'var(--ok)':'var(--grad)'}}
       />
      ))}
     </div>
     <div className="lbl">{D.days.map(([d])=><span key={d}>{new Date(d).getDate()}</span>)}</div>
    </div>

    <div className="card">
     <div className="h">{t('byHour')}</div>
     <div className="bars">
      {D.ha.map((v,i)=>(
       <motion.div key={i} initial={{height:0}} animate={{height:v/hx*130}} transition={{delay:i*.02}} style={{background:tierColor[D.tier(v)]}}/>
      ))}
     </div>
     <div className="lbl">{D.hi.map(h=><span key={h}>{h%2?'':hl(h)}</span>)}</div>
     {s.rounds.length>=30?(
      <>
       <div className="sub" style={{marginTop:10}}>🟢 {t('peak')}: <b>{D.peak.map(hl).join(', ')||'–'}</b></div>
       <div className="sub">🔴 {t('focus')}: <b>{D.low.map(hl).join(', ')||'–'}</b></div>
      </>
     ):<div className="sub" style={{marginTop:10}}>✨ {s.rounds.length}/30</div>}
    </div>

    <div className="card">
     <div className="h">Mon – Sun</div>
     <div className="bars">{D.wd.map((v,i)=><motion.div key={i} initial={{height:0}} animate={{height:v/dx*130}} style={{background:'linear-gradient(var(--vio),var(--rose))'}}/>)}</div>
     <div className="lbl">{['M','T','W','T','F','S','S'].map((x,i)=><span key={i}>{x}</span>)}</div>
    </div>

    <div className="card">
     <div className="h">{t('cal')}</div>
     <div className="heat" style={{gridTemplateColumns:'repeat(26,1fr)'}}>
      {D.cells.map((v,i)=><i key={i} style={v===null?{visibility:'hidden'}:v?{background:`rgba(25,227,196,${Math.min(1,.25+v/s.dayTargets[i%7]*.75)})`}:{}}/>)}
     </div>
    </div>
   </div>

   {s.mantras.length>1&&s.rounds.length>0&&(
    <div className="card">
     <div className="h">{t('mantraSplit')}</div>
     {s.mantras.map(m=>{
      const cnt=D.byM[m.id]||0,pct=Math.round(cnt/Math.max(1,s.rounds.length)*100);
      return (
       <div key={m.id} style={{marginBottom:10}}>
        <div className="row" style={{justifyContent:'space-between'}}><span style={{fontSize:14}}>{m.name}</span><span className="sub">{cnt} ({pct}%)</span></div>
        <div className="bar"><i style={{width:pct+'%'}}/></div>
       </div>
      );
     })}
    </div>
   )}
  </>
 );
}

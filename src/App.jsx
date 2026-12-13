import {Suspense,lazy,useEffect} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {useStore,useUI,useT,useNow,sync,sb,countIn,soh,sod,mondayOf,wdi,calcStreak,PRESETS} from './lib.js';
import {Ring,boom} from './ui.jsx';
import {getNextEkadashi} from './panchang.js';

const Onboard=lazy(()=>import('./Onboard.jsx'));
const Auth=lazy(()=>import('./Onboard.jsx').then(m=>({default:m.Auth})));
const JaapMode=lazy(()=>import('./JaapMode.jsx'));
const Sadhana=lazy(()=>import('./Screens.jsx').then(m=>({default:m.Sadhana})));
const Insights=lazy(()=>import('./Screens.jsx').then(m=>({default:m.Insights})));
const Settings=lazy(()=>import('./Settings.jsx'));

function Home(){
 const s=useStore(),t=useT(),ui=useUI(),now=useNow();
 const isHi=s.profile.lang==='hi';
 const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0]||PRESETS[0];
 const h0=soh(now),hc=countIn(s.rounds,h0,h0+36e5),hr=new Date(now).getHours(),act=hr>=s.wake&&hr<s.sleep;
 const minLeft=60-new Date(now).getMinutes();
 const pc=countIn(s.rounds,h0-36e5,h0),pAct=((hr+23)%24)>=s.wake&&((hr+23)%24)<s.sleep;
 const d0=sod(now),td=countIn(s.rounds,d0,d0+864e5),dt=s.dayTargets[wdi(now)],wk=countIn(s.rounds,mondayOf(now),now+1);
 const st=calcStreak(s.rounds,s.dayTargets,now);
 const ek=getNextEkadashi(now);

 const tap=(n=1)=>{
  s.addRound(n);
  if(navigator.vibrate)navigator.vibrate(15);
  if(act&&hc<s.target&&hc+n>=s.target)boom(t('hourDone'));
  else if(td<dt&&td+n>=dt)boom(t('dayDone'));
 };

 useEffect(()=>{
  const k=e=>{
   if(e.code==='Space'&&!/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName)&&!useUI.getState().jaap){
    e.preventDefault();tap(1);
   }
  };
  window.addEventListener('keydown',k);
  return()=>window.removeEventListener('keydown',k);
 });

 const hello=s.profile.name?`${t('greet')}, ${s.profile.name}`:t('greet');
 const dayPct=Math.min(100,Math.round(td/Math.max(1,dt)*100));

 return (
  <>
   <div className="top">
    <div>
     <div className="hi">{hello} 🙏</div>
     <div className="sub">
      {st>0?`🔥 ${st} ${t('streak')}`:new Date(now).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}
     </div>
    </div>
    <button className="chip" onClick={()=>useUI.setState(u=>u.user?{tab:'settings'}:{auth:true})}>
     {ui.user?'👤 '+ui.user.email.split('@')[0].slice(0,10):t('login')}
    </button>
   </div>

   <div className="two">
    <div>
     <motion.div className="card hero" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
      <div className="photo" style={m.photo?{backgroundImage:`url(${m.photo})`}:{}}>{!m.photo&&'🪷'}</div>
      <div className="mantra">{m.text}</div>
      {s.mantras.length>1&&(
       <div className="row" style={{justifyContent:'center',marginTop:12}}>
        {s.mantras.map(x=>(
         <button key={x.id} className={'chip'+(x.id===s.active?' on':'')} style={{flex:'none'}} onClick={()=>s.patch({active:x.id})}>{x.name}</button>
        ))}
       </div>
      )}
     </motion.div>

     {ek&&ek.daysLeft<=3&&(
      <div className="card ek-card" style={{cursor:'pointer'}} onClick={()=>useUI.setState({tab:'sadhana'})}>
       <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <div>
         <div className="h" style={{marginBottom:2,color:'var(--gold)'}}>
          🌙 {ek.isToday?t('ekadashiToday'):ek.daysLeft===1?t('tomorrow'):`${ek.daysLeft} ${t('daysAway')}`}
         </div>
         <div style={{fontWeight:700}}>{isHi?ek.hi:ek.en}</div>
        </div>
        <span className="sub">{ek.date} →</span>
       </div>
      </div>
     )}

     <div className="card">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center',marginBottom:6}}>
       <div className="h" style={{margin:0}}>{t('dayT')}</div>
       <div className="sub"><b>{td}</b> / {dt} ({dayPct}%)</div>
      </div>
      <div className="bar" style={{height:10}}><i style={{width:dayPct+'%',background:td>=dt?'var(--ok)':'var(--grad)'}}/></div>
     </div>
    </div>

    <div>
     <div className="card" style={{textAlign:'center'}}>
      <div className="row" style={{justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
       <div className="h" style={{margin:0}}>{act?t('thisHour'):'🌙 '+t('rest')}</div>
       {act&&<span className="sub">{minLeft}{t('minLeft')}</span>}
      </div>
      <Ring v={hc} max={s.target} done={act&&hc>=s.target}>
       <div className="big">{hc}</div>
       <div className="sub">{t('of')} {s.target}</div>
      </Ring>
      <div className="sub" style={{marginTop:12}}>
       {act?(hc>=s.target?'✨ '+t('met'):`${s.target-hc} ${t('left')}`):t('restS')}
      </div>
      {pAct&&(
       <div className="sub" style={{marginTop:4}}>
        {t('prev')}: <b style={{color:pc>=s.target?'var(--teal)':'var(--rose)'}}>{pc>=s.target?'✓ ':'✗ '}{pc}/{s.target}</b>
       </div>
      )}
     </div>

     <div className="orbwrap">
      <motion.button className="orb" whileTap={{scale:.91}} onClick={()=>tap(1)}>
       +1<small>{s.rounds.length===0?t('start'):'ROUND'}</small>
      </motion.button>
     </div>

     <div className="row" style={{justifyContent:'center',marginBottom:12}}>
      <button className="chip" style={{flex:'none'}} onClick={()=>tap(5)}>+5</button>
      <button className="chip" style={{flex:'none'}} onClick={()=>tap(10)}>+10</button>
      <button className="chip" style={{flex:'none'}} onClick={()=>s.undo()}>↩ {t('undo')}</button>
     </div>

     {s.rounds.length===0&&<div className="card sub" style={{textAlign:'center'}}>{t('empty')}</div>}

     <div style={{marginBottom:14}}>
      <button className="btn" style={{width:'100%'}} onClick={()=>useUI.setState({jaap:true})}>📿 {t('mala')} (108)</button>
     </div>

     <div className="card row">
      <div className="stat"><div className="h">{t('today')}</div><b>{td}</b><div className="bar"><i style={{width:dayPct+'%'}}/></div><div className="sub">/ {dt}</div></div>
      <div className="stat"><div className="h">{t('week')}</div><b>{wk}</b></div>
      <div className="stat"><div className="h">{t('life')}</div><b>{s.rounds.length}</b></div>
     </div>
    </div>
   </div>
  </>
 );
}

const TABS=[['home','📿','Jaap'],['sadhana','🪔','Sadhana'],['insights','📊','Insights'],['settings','⚙️','Settings']];

export default function App(){
 const s=useStore(),ui=useUI(),t=useT();

 useEffect(()=>{
  document.documentElement.dataset.theme=s.profile.theme||'dark';
 },[s.profile.theme]);

 useEffect(()=>{
  sb.auth.getSession().then(({data})=>{
   useUI.setState({user:data.session?data.session.user:null});
   if(data.session)sync.pull();
  });
  const {data:sub}=sb.auth.onAuthStateChange((ev,ss)=>{
   useUI.setState({user:ss?ss.user:null});
   if(ev==='PASSWORD_RECOVERY')useUI.setState({recovery:true,auth:true});
   if(ev==='SIGNED_IN')sync.pull();
  });
  const v=()=>{if(document.visibilityState==='visible')sync.pull()};
  document.addEventListener('visibilitychange',v);
  window.addEventListener('online',sync.run);
  return()=>{
   sub.subscription.unsubscribe();
   document.removeEventListener('visibilitychange',v);
   window.removeEventListener('online',sync.run);
  };
 },[]);

 // Client-side hourly nudge when app is open/installed
 useEffect(()=>{
  let lastHr=-1;
  const iv=setInterval(()=>{
   const st=useStore.getState();
   if(!st.reminders?.enabled||!st.reminders?.hourly)return;
   if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
   const now=Date.now(),d=new Date(now),hr=d.getHours(),min=d.getMinutes();
   if(hr>=st.wake&&hr<st.sleep&&min>=45&&lastHr!==hr){
    const h0=soh(now),hc=countIn(st.rounds,h0,h0+36e5);
    if(hc<st.target){
     lastHr=hr;
     new Notification('🪷 Jaap & Sadhana',{body:`${st.target-hc} rounds left for this hour`});
    }
   }
  },60000);
  return()=>clearInterval(iv);
 },[]);

 const petals=Array.from({length:10},(_,i)=>(
  <span key={i} className="petal" style={{left:(i*10+3)+'%',animationDuration:(16+i*2.3)+'s',animationDelay:-(i*3)+'s'}}/>
 ));

 return (
  <>
   <div className="blob b1"/><div className="blob b2"/><div className="blob b3"/>{petals}
   <Suspense fallback={null}>
    {!s.profile.onboarded?<Onboard/>:(
     <div className="app">
      <AnimatePresence mode="wait">
       <motion.div key={ui.tab} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.2}}>
        {ui.tab==='home'&&<Home/>}
        {ui.tab==='sadhana'&&<Sadhana/>}
        {ui.tab==='insights'&&<Insights/>}
        {ui.tab==='settings'&&<Settings/>}
       </motion.div>
      </AnimatePresence>
      <div className="nav">
       {TABS.map(([k,e])=>(
        <button key={k} className={ui.tab===k?'on':''} onClick={()=>useUI.setState({tab:k})}>
         {ui.tab===k&&<motion.div layoutId="pill" className="pill" transition={{type:'spring',stiffness:400,damping:32}}/>}
         <span className="e">{e}</span>
         <span className="t">{k==='home'?'Jaap':k==='sadhana'?t('sadhana'):k==='insights'?t('insights'):t('settings')}</span>
        </button>
       ))}
      </div>
     </div>
    )}
    {ui.jaap&&<JaapMode/>}
    {ui.auth&&<Auth/>}
   </Suspense>
   <AnimatePresence>
    {ui.toast&&<motion.div key={ui.toast.k} className="toast" initial={{y:-60,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-60,opacity:0}}>{ui.toast.text}</motion.div>}
   </AnimatePresence>
  </>
 );
}

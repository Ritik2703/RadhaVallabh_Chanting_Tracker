import {useState} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {useStore,useUI,useT,sb,sync,PRESETS,SAMPRADAYAS,TASKS,uid,resizeImg} from './lib.js';

export function Auth(){
 const t=useT(),ui=useUI();
 const [mode,setMode]=useState(ui.recovery?'new':'in'),[e,setE]=useState(''),[p,setP]=useState(''),[msg,setMsg]=useState('');
 const close=()=>useUI.setState({auth:false,recovery:false});
 const go=async()=>{
  setMsg('…');let r;
  if(mode==='new')r=await sb.auth.updateUser({password:p});
  else if(mode==='forgot')r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin});
  else if(mode==='up')r=await sb.auth.signUp({email:e,password:p});
  else r=await sb.auth.signInWithPassword({email:e,password:p});
  if(r.error)return setMsg(r.error.message);
  if(mode==='forgot')return setMsg(t('sent'));
  if(mode==='up'&&!r.data.session)return setMsg(t('sent'));
  close();sync.pull();
 };
 return (
  <div className="over" style={{zIndex:70}}>
   <motion.div className="card" style={{width:'min(400px,100%)',textAlign:'left'}} initial={{scale:.9,opacity:0}} animate={{scale:1,opacity:1}}>
    <div className="hi" style={{marginBottom:12}}>{mode==='new'?t('newPw'):mode==='forgot'?t('forgot'):mode==='up'?t('signup'):t('login')}</div>
    {mode!=='new'&&<input className="in" type="email" placeholder={t('email')} value={e} onChange={x=>setE(x.target.value)}/>}
    {mode!=='forgot'&&<input className="in" type="password" placeholder={t('pw')} value={p} onChange={x=>setP(x.target.value)}/>}
    <button className="btn" style={{width:'100%'}} onClick={go}>{mode==='up'?t('signup'):mode==='forgot'?t('reset'):mode==='new'?t('save'):t('login')}</button>
    {msg&&<div className="sub" style={{margin:'10px 0'}}>{msg}</div>}
    <div className="row" style={{marginTop:12,fontSize:13}}>
     {mode==='in'&&<><a onClick={()=>setMode('up')}>{t('signup')}</a><a onClick={()=>setMode('forgot')}>{t('forgot')}</a></>}
     {(mode==='up'||mode==='forgot')&&<a onClick={()=>setMode('in')}>{t('login')}</a>}
    </div>
    <button className="chip" style={{marginTop:14,width:'100%'}} onClick={close}>{t('local')}</button>
   </motion.div>
  </div>
 );
}

export default function Onboard(){
 const s=useStore(),t=useT(),[step,setStep]=useState(0),[sel,setSel]=useState(['rv']),[cust,setCust]=useState({name:'',text:'',beads:108,photo:''});
 const isHi=s.profile.lang==='hi';

 const pickSampradaya=sp=>{
  setSel([sp.mantraId]);
  let finalTasks;
  if(sp.customTasks){
   finalTasks=sp.customTasks.map(([id,n,e])=>({id,n,e}));
  }else{
   const taskMap=new Map(TASKS.map(x=>[x.id,x]));
   (sp.extraTasks||[]).forEach(([id,n,e])=>taskMap.set(id,{id,n,e}));
   finalTasks=[...taskMap.values()];
  }
  s.patch(st=>({
   profile:{...st.profile,sampradaya:sp.id,showEkadashi:!!sp.showEkadashi,showAshtayam:!!sp.showAshtayam},
   target:sp.hourT,
   dayTargets:Array(7).fill(sp.dayT),
   tasks:finalTasks,
   granths:st.granths&&st.granths.length?st.granths:[{id:uid(),title:sp.sampleGranth,current:0,total:100,note:'',updatedAt:Date.now()}]
  }));
 };

 const fin=()=>{
  const list=[...PRESETS.filter(p=>sel.includes(p.id)),...(cust.text?[{id:uid(),name:cust.name||cust.text,text:cust.text,beads:Math.max(1,+cust.beads||108),keywords:[],photo:cust.photo}]:[])];
  if(!list.length)list.push(PRESETS[0]);
  s.patch(st=>({mantras:list,active:list[0].id,profile:{...st.profile,onboarded:true}}));
 };

 const steps=[
  <div key="0">
   <div className="hi" style={{fontSize:28}}>✨ {t('hello')}</div>
   <div className="sub" style={{margin:'6px 0 16px'}}>Universal Chanting & Practice Tracker</div>
   <div className="row" style={{marginBottom:14}}>
    {[['en','English'],['hi','हिन्दी']].map(([k,n])=>(
     <button key={k} className={'chip'+(s.profile.lang===k?' on':'')} onClick={()=>s.patch(st=>({profile:{...st.profile,lang:k}}))}>{n}</button>
    ))}
   </div>
   <input className="in" placeholder={t('namePh')} value={s.profile.name} onChange={e=>s.patch(st=>({profile:{...st.profile,name:e.target.value}}))}/>
   <div className="h" style={{marginTop:10}}>{t('tradition')}</div>
   <div className="sub" style={{marginBottom:8}}>{t('traditionS')}</div>
   <div style={{display:'grid',gap:7}}>
    {SAMPRADAYAS.map(sp=>(
     <button key={sp.id} className={'chip'+(s.profile.sampradaya===sp.id?' on':'')} style={{textAlign:'left',borderRadius:16}} onClick={()=>pickSampradaya(sp)}>
      {sp.icon} {isHi?sp.nameHi:sp.name}
     </button>
    ))}
   </div>
  </div>,
  <div key="1">
   <div className="hi">{t('mantraQ')}</div>
   <div className="sub" style={{margin:'6px 0 14px'}}>{t('mantraS')}</div>
   <div style={{display:'grid',gap:8,maxHeight:'46vh',overflowY:'auto',paddingRight:4}}>
    {PRESETS.map(p=>(
     <button key={p.id} className={'chip'+(sel.includes(p.id)?' on':'')} style={{textAlign:'left',borderRadius:18}} onClick={()=>setSel(x=>x.includes(p.id)?x.filter(i=>i!==p.id):[...x,p.id])}>
      <b>{p.name}</b> <span className="sub">({p.beads})</span> <span style={{opacity:.85}}>· {p.text}</span>
     </button>
    ))}
   </div>
   <div className="h" style={{marginTop:14}}>{t('custom')}</div>
   <input className="in" placeholder="Mantra / Prayer text" value={cust.text} onChange={e=>setCust({...cust,text:e.target.value})}/>
   <div className="row" style={{alignItems:'center',marginBottom:8}}>
    {[33,50,99,108].map(n=>(
     <button key={n} className={'chip'+(cust.beads===n?' on':'')} style={{flex:'none'}} onClick={()=>setCust({...cust,beads:n})}>{n}</button>
    ))}
    <input className="in" style={{margin:0,width:80,flex:'none'}} type="number" min="1" value={cust.beads} onChange={e=>setCust({...cust,beads:Math.max(1,+e.target.value||108)})}/>
   </div>
   <label className="chip" style={{display:'inline-block'}}>📷 Photo<input type="file" accept="image/*" hidden onChange={async e=>{const f=e.target.files[0];if(f)setCust({...cust,photo:await resizeImg(f)})}}/></label>
   {cust.photo&&<span className="sub"> ✓</span>}
  </div>,
  <div key="2">
   <div className="hi">{t('rhythm')}</div>
   <div className="sub" style={{margin:'6px 0 14px'}}>You can change all of this later.</div>
   <div className="h">{t('hourT')}</div>
   <input className="in" type="number" min="1" value={s.target} onChange={e=>s.patch({target:Math.max(1,+e.target.value||1)})}/>
   <div className="h">{t('dayT')}</div>
   <input className="in" type="number" min="1" value={s.dayTargets[0]} onChange={e=>s.patch({dayTargets:Array(7).fill(Math.max(1,+e.target.value||1))})}/>
   <div className="row">
    <div><div className="h">{t('wake')}</div><select className="in" value={s.wake} onChange={e=>s.patch({wake:+e.target.value})}>{[...Array(24)].map((_,h)=><option key={h} value={h}>{h}:00</option>)}</select></div>
    <div><div className="h">{t('sleep')}</div><select className="in" value={s.sleep} onChange={e=>s.patch({sleep:+e.target.value})}>{[...Array(24)].map((_,h)=><option key={h} value={h}>{h}:00</option>)}</select></div>
   </div>
  </div>
 ];

 return (
  <div className="over" style={{zIndex:5,overflowY:'auto',justifyContent:'flex-start',paddingTop:'max(24px,env(safe-area-inset-top))'}}>
   <div style={{width:'min(440px,100%)'}}>
    <div className="row" style={{marginBottom:14}}>
     {[0,1,2].map(i=><div key={i} className="bar" style={{margin:0}}><i style={{width:i<=step?'100%':'0'}}/></div>)}
    </div>
    <AnimatePresence mode="wait">
     <motion.div key={step} className="card" style={{textAlign:'left'}} initial={{x:40,opacity:0}} animate={{x:0,opacity:1}} exit={{x:-40,opacity:0}} transition={{duration:.22}}>
      {steps[step]}
     </motion.div>
    </AnimatePresence>
    <div className="row" style={{paddingBottom:20}}>
     {step>0&&<button className="btn g" onClick={()=>setStep(step-1)}>{t('back')}</button>}
     <button className="btn" onClick={()=>step<2?setStep(step+1):fin()}>{step<2?t('next'):t('finish')}</button>
    </div>
   </div>
  </div>
 );
}

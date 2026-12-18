import {useState} from 'react';
import {useStore,useUI,useT,sb,sync,uid,resizeImg,toast,THEMES,SAMPRADAYAS,getTradition,notify} from './lib.js';
import {ekadashiList,isoDate} from './panchang.js';

export default function Settings(){
 const s=useStore(),t=useT(),ui=useUI();
 const [fb,setFb]=useState('');
 const [mn,setMn]=useState({name:'',text:'',beads:108,photo:''});
 const [impBusy,setImpBusy]=useState(false);
 const [showCal,setShowCal]=useState(false);
 const [delModal,setDelModal]=useState(false);
 const [privModal,setPrivModal]=useState(false);

 const isHi=s.profile.lang==='hi';
 const tr=getTradition(s.profile.sampradaya);
 const showEk=s.profile.showEkadashi??tr.showEkadashi;
 const showAsh=s.profile.showAshtayam??tr.showAshtayam;

 const P=(k,v)=>s.patch(st=>({profile:{...st.profile,[k]:v}}));
 const D=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 const upd=(id,k,v)=>s.patch(st=>({mantras:st.mantras.map(m=>m.id===id?{...m,[k]:v}:m)}));

 const send=async()=>{
  if(!fb.trim())return;
  await sb.from('feedback').insert({user_id:ui.user?ui.user.id:null,text:fb.trim(),lang:s.profile.lang});
  setFb('');toast(t('thanks'));
 };

 const logout=async()=>{
  await sync.run();
  await sb.auth.signOut();
  localStorage.removeItem('jaap-v2');
  location.reload();
 };

 const confirmWipe=async()=>{
  setDelModal(false);
  await sb.from('rounds').delete().eq('user_id',ui.user.id);
  await sb.from('user_settings').delete().eq('user_id',ui.user.id);
  toast('✓');
 };

 const exp=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(useStore.getState(),null,1)],{type:'application/json'}));
  a.download='jaap-backup.json';
  a.click();
 };

 const runImport=async()=>{
  setImpBusy(true);
  try{
   const res=await sync.importV1();
   if(res.count>0)toast(`${t('importOk')} (+${res.count})`);
   else toast(t('importNone'));
  }catch(e){
   toast('⚠️ '+(e.message||'Import failed'));
  }finally{setImpBusy(false)}
 };

 const changeTradition=id=>{
  const nextTr=getTradition(id);
  s.patch(st=>({
   profile:{...st.profile,sampradaya:id,showEkadashi:!!nextTr.showEkadashi,showAshtayam:!!nextTr.showAshtayam}
  }));
 };

 const rem=s.reminders||{enabled:false,hourly:true,amritvela:'05:00'};
 const setRem=patch=>s.patch(st=>({reminders:{...(st.reminders||rem),...patch}}));

 const askNotif=async()=>{
  if(!('Notification' in window)){toast('Notifications unsupported');return}
  const perm=await Notification.requestPermission();
  if(perm==='granted'){
   setRem({enabled:true});
   notify('✨ Jaap & Practice',t('hourDone'));
  }else{
   toast('Notification permission denied');
  }
 };

 const todayIso=isoDate(Date.now());
 const upcomingEk=ekadashiList(s.profile.sampradaya).filter(e=>e[0]>=todayIso).slice(0,10);

 return (
  <>
   <div className="top"><div className="hi">⚙️ {t('settings')}</div></div>
   <div className="two">
    <div>
     <div className="card">
      <div className="h">{t('account')}</div>
      {ui.user?(
       <>
        <div className="sub" style={{marginBottom:10}}>{ui.user.email} · {ui.status==='synced'?'✓ '+t('sync'):ui.status==='error'?'⚠️':''}</div>
        <div className="row">
         <button className="btn g" onClick={logout}>{t('logout')}</button>
         <button className="btn g" onClick={()=>setDelModal(true)}>{t('del')}</button>
        </div>
        <div style={{marginTop:14,paddingTop:12,borderTop:'1px solid var(--bd)'}}>
         <div className="sub" style={{marginBottom:8}}>{t('importV1Desc')}</div>
         <button className="chip" disabled={impBusy} onClick={runImport}>{impBusy?'…':`📥 ${t('importV1')}`}</button>
        </div>
       </>
      ):(
       <>
        <div className="sub" style={{marginBottom:10}}>{t('nosync')}</div>
        <button className="btn" onClick={()=>useUI.setState({auth:true})}>{t('login')}</button>
       </>
      )}
     </div>

     <div className="card">
      <div className="h">{t('lang')} · {t('theme')}</div>
      <div className="row" style={{marginBottom:12}}>
       {[['en','English'],['hi','हिन्दी']].map(([k,n])=>(
        <button key={k} className={'chip'+(s.profile.lang===k?' on':'')} onClick={()=>P('lang',k)}>{n}</button>
       ))}
      </div>
      <div className="theme-grid">
       {THEMES.map(th=>(
        <button key={th.id} className={'theme-btn'+(s.profile.theme===th.id?' on':'')} onClick={()=>P('theme',th.id)}>
         <span className="swatches">{th.swatches.map((c,i)=><i key={i} style={{background:c}}/>)}</span>
         <span>{isHi?th.hi:th.en}</span>
        </button>
       ))}
      </div>
      <label className="row" style={{alignItems:'center',gap:8,cursor:'pointer',marginTop:12}}>
       <input type="checkbox" checked={!!s.profile.calm} onChange={e=>P('calm',e.target.checked)}/>
       <span className="sub">🧘 {t('calmMode')}</span>
      </label>
      <input className="in" style={{marginTop:12}} placeholder={t('namePh')} value={s.profile.name} onChange={e=>P('name',e.target.value)}/>
      <div className="sub" style={{marginBottom:6}}>{t('tradition')}</div>
      <select className="in" value={s.profile.sampradaya||'rv'} onChange={e=>changeTradition(e.target.value)}>
       {SAMPRADAYAS.map(sp=><option key={sp.id} value={sp.id}>{sp.icon} {isHi?sp.nameHi:sp.name}</option>)}
      </select>
      <div className="sub" style={{marginBottom:6}}>{t('featToggles')}</div>
      <label className="row" style={{alignItems:'center',gap:8,cursor:'pointer',marginBottom:6}}>
       <input type="checkbox" checked={!!showEk} onChange={e=>P('showEkadashi',e.target.checked)}/>
       <span className="sub">{t('showEk')}</span>
      </label>
      <label className="row" style={{alignItems:'center',gap:8,cursor:'pointer'}}>
       <input type="checkbox" checked={!!showAsh} onChange={e=>P('showAshtayam',e.target.checked)}/>
       <span className="sub">{t('showAsh')}</span>
      </label>
     </div>

     <div className="card">
      <div className="h">{t('targets')}</div>
      <div className="sub">{t('hourT')}</div>
      <input className="in" type="number" min="1" value={s.target} onChange={e=>s.patch({target:Math.max(1,+e.target.value||1)})}/>
      <div className="sub">{t('dayT')}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:6,marginBottom:10}}>
       {D.map((d,i)=>(
        <div key={d}>
         <div className="sub" style={{textAlign:'center'}}>{d}</div>
         <input className="in" style={{padding:'10px 4px',textAlign:'center',marginBottom:0}} type="number" min="1" value={s.dayTargets[i]} onChange={e=>{const a=[...s.dayTargets];a[i]=Math.max(1,+e.target.value||1);s.patch({dayTargets:a})}}/>
        </div>
       ))}
      </div>
      <div className="row">
       <div><div className="sub">{t('wake')}</div><select className="in" style={{marginBottom:0}} value={s.wake} onChange={e=>s.patch({wake:+e.target.value})}>{[...Array(24)].map((_,h)=><option key={h} value={h}>{h}:00</option>)}</select></div>
       <div><div className="sub">{t('sleep')}</div><select className="in" style={{marginBottom:0}} value={s.sleep} onChange={e=>s.patch({sleep:+e.target.value})}>{[...Array(24)].map((_,h)=><option key={h} value={h}>{h}:00</option>)}</select></div>
      </div>
     </div>

     <div className="card">
      <div className="h">🔔 {t('reminders')}</div>
      <div className="sub" style={{marginBottom:8}}>{t('remNote')}</div>
      <div className="row" style={{alignItems:'center',marginBottom:10}}>
       <button className={'chip'+(rem.enabled?' on':'')} onClick={rem.enabled?()=>setRem({enabled:false}):askNotif}>
        {rem.enabled?'✓ '+t('enableNotif'):t('enableNotif')}
       </button>
       {rem.enabled&&(
        <button className="chip" onClick={()=>notify('✨ Jaap & Practice',`${t('thisHour')}: ${s.target} rounds`)}>
         {t('testNotif')}
        </button>
       )}
      </div>
      <label className="row" style={{alignItems:'center',gap:8,cursor:'pointer',marginBottom:10}}>
       <input type="checkbox" checked={!!rem.hourly} onChange={e=>setRem({hourly:e.target.checked})}/>
       <span className="sub">{t('hourlyNudge')}</span>
      </label>
      <div className="sub" style={{marginBottom:4}}>{t('amritvelaTime')}</div>
      <input className="in" type="time" value={rem.amritvela||'05:00'} onChange={e=>setRem({amritvela:e.target.value})}/>
      <div className="sub">{t('notifNote')}</div>
     </div>
    </div>

    <div>
     <div className="card">
      <div className="h">{t('mantras')}</div>
      {s.mantras.map(m=>(
       <div key={m.id} style={{padding:'10px 0',borderBottom:'1px solid var(--bd)'}}>
        <input className="in" value={m.name} onChange={e=>upd(m.id,'name',e.target.value)}/>
        <input className="in" value={m.text} onChange={e=>upd(m.id,'text',e.target.value)}/>
        <div className="row" style={{alignItems:'center',marginBottom:8}}>
         <span className="sub" style={{flex:'none'}}>{t('beadCount')}:</span>
         {[33,50,99,108].map(n=>(
          <button key={n} className={'chip'+((m.beads||108)===n?' on':'')} style={{flex:'none',padding:'5px 10px',fontSize:12}} onClick={()=>upd(m.id,'beads',n)}>{n}</button>
         ))}
         <input className="in" style={{margin:0,width:72,flex:'none',padding:'6px 8px'}} type="number" min="1" value={m.beads||108} onChange={e=>upd(m.id,'beads',Math.max(1,+e.target.value||108))}/>
        </div>
        <div className="row">
         <label aria-label="Upload photo" className="chip" style={{flex:'none'}}>📷<input type="file" accept="image/*" hidden onChange={async e=>{const f=e.target.files[0];if(f)upd(m.id,'photo',await resizeImg(f))}}/></label>
         {s.mantras.length>1&&(
          <button aria-label="Delete mantra" className="chip" style={{flex:'none'}} onClick={()=>s.patch(st=>({mantras:st.mantras.filter(x=>x.id!==m.id),active:st.active===m.id?st.mantras.find(x=>x.id!==m.id).id:st.active}))}>🗑</button>
         )}
        </div>
       </div>
      ))}
      <div className="h" style={{marginTop:14}}>{t('custom')}</div>
      <input className="in" placeholder="Name" value={mn.name} onChange={e=>setMn({...mn,name:e.target.value})}/>
      <input className="in" placeholder="Mantra / Prayer" value={mn.text} onChange={e=>setMn({...mn,text:e.target.value})}/>
      <div className="row" style={{alignItems:'center',marginBottom:10}}>
       <span className="sub" style={{flex:'none'}}>{t('beadCount')}:</span>
       {[33,50,99,108].map(n=>(
        <button key={n} className={'chip'+(mn.beads===n?' on':'')} style={{flex:'none',padding:'5px 10px',fontSize:12}} onClick={()=>setMn({...mn,beads:n})}>{n}</button>
       ))}
       <input className="in" style={{margin:0,width:72,flex:'none',padding:'6px 8px'}} type="number" min="1" value={mn.beads} onChange={e=>setMn({...mn,beads:Math.max(1,+e.target.value||108)})}/>
      </div>
      <button className="btn" onClick={()=>{if(mn.text.trim()){s.patch(st=>({mantras:[...st.mantras,{id:uid(),name:mn.name||mn.text,text:mn.text,beads:mn.beads||108,keywords:[],photo:''}]}));setMn({name:'',text:'',beads:108,photo:''})}}}>+ {t('add')}</button>
     </div>

     {showEk&&(
      <div className="card">
       <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <div className="h" style={{margin:0}}>🌙 {t('panchang')}</div>
        <button className="chip" style={{flex:'none'}} onClick={()=>setShowCal(!showCal)}>{showCal?'▲':'▼'}</button>
       </div>
       {showCal&&(
        <div style={{marginTop:10}}>
         <div className="sub" style={{marginBottom:6}}>{t('ekNote')}</div>
        {upcomingEk.map(([dt,en,hi,pk,par])=>(
          <div key={dt} style={{padding:'8px 0',borderTop:'1px solid var(--bd)',fontSize:13}}>
           <div><b>{dt}</b> · {isHi?hi:en} <span className="sub">({pk})</span></div>
           <div className="sub">{par}</div>
          </div>
         ))}
        </div>
       )}
      </div>
     )}

     <div className="card">
      <div className="h">{t('install')} · {t('privacy')}</div>
      {ui.canInstall?<button className="btn" onClick={()=>window.__ip&&window.__ip.prompt()}>{t('install')}</button>:<div className="sub">{t('iosTip')}</div>}
      <div className="row" style={{marginTop:10}}>
       <button className="btn g" onClick={exp}>{t('exp')}</button>
       <button className="btn g" onClick={()=>setPrivModal(true)}>🔒 {t('privacy')}</button>
      </div>
     </div>

     <div className="card">
      <div className="h">{t('feedback')}</div>
      <textarea className="in" rows="3" value={fb} onChange={e=>setFb(e.target.value)}/>
      <button className="btn" onClick={send}>{t('send')}</button>
     </div>
    </div>
   </div>

   {delModal&&(
    <div className="modal-bg" onClick={()=>setDelModal(false)}>
     <div className="card" style={{width:'min(360px,92vw)'}} onClick={e=>e.stopPropagation()}>
      <div className="hi" style={{fontSize:18,marginBottom:8}}>{t('delConfirmQ')}</div>
      <div className="sub" style={{marginBottom:16}}>{t('delConfirmD')}</div>
      <div className="row">
       <button className="btn g" onClick={()=>setDelModal(false)}>{t('cancel')}</button>
       <button className="btn" style={{background:'var(--rose)'}} onClick={confirmWipe}>{t('confirmDel')}</button>
      </div>
     </div>
    </div>
   )}

   {privModal&&(
    <div className="modal-bg" onClick={()=>setPrivModal(false)}>
     <div className="card" style={{width:'min(420px,92vw)'}} onClick={e=>e.stopPropagation()}>
      <div className="hi" style={{fontSize:19,marginBottom:10}}>🔒 {t('privacyTitle')}</div>
      <div className="sub" style={{lineHeight:1.6,marginBottom:16}}>{t('privacyBody')}</div>
      <button className="btn" style={{width:'100%'}} onClick={()=>setPrivModal(false)}>OK</button>
     </div>
    </div>
   )}
  </>
 );
}

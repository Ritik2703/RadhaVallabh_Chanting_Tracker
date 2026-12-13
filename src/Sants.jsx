import {useState} from 'react';
import {motion} from 'framer-motion';
import {useStore,useT} from './lib.js';
import {SANT_AREAS,SANTS} from './santsData.js';

export default function Sants(){
 const s=useStore(),t=useT();
 const isHi=s.profile.lang==='hi';
 const [area,setArea]=useState('all');
 const [q,setQ]=useState('');

 const list=SANTS.filter(x=>{
  if(area!=='all'&&x.area!==area)return false;
  if(!q.trim())return true;
  const sLow=q.toLowerCase();
  return [x.name,x.nameHi,x.region,x.shloka,x.introEn,x.introHi].some(f=>f.toLowerCase().includes(sLow));
 });

 return (
  <>
   <div className="top">
    <div>
     <div className="hi">📜 {t('sants')}</div>
     <div className="sub">{t('santsSub')}</div>
    </div>
   </div>

   <input
    className="in"
    placeholder={t('searchSants')}
    value={q}
    onChange={e=>setQ(e.target.value)}
   />

   <div className="row" style={{marginBottom:14,gap:6}}>
    {SANT_AREAS.map(a=>(
     <button
      key={a.id}
      className={'chip'+(area===a.id?' on':'')}
      style={{flex:'none',padding:'7px 12px',fontSize:12}}
      onClick={()=>setArea(a.id)}
     >
      {isHi?a.hi:a.en}
     </button>
    ))}
   </div>

   <div className="two">
    {list.map((x,idx)=>(
     <motion.div
      key={x.id}
      className="card"
      initial={{opacity:0,y:10}}
      animate={{opacity:1,y:0}}
      transition={{delay:Math.min(.25,idx*.03)}}
     >
      <div className="row" style={{alignItems:'center',gap:10,marginBottom:8}}>
       <div className="thumb" style={{width:44,height:44,fontSize:22}}>{x.icon}</div>
       <div style={{flex:1}}>
        <div style={{fontWeight:700,fontSize:16}}>{isHi?x.nameHi:x.name}</div>
        <div className="sub" style={{fontSize:12}}>{isHi?x.regionHi:x.region}</div>
       </div>
      </div>

      <p style={{margin:'0 0 10px',fontSize:13.5,lineHeight:1.5}}>
       {isHi?x.introHi:x.introEn}
      </p>

      <div className="shloka-box">
       <div className="shloka-txt">“{x.shloka}”</div>
       <div className="sub" style={{marginTop:4,fontSize:12}}>{isHi?x.meaningHi:x.meaningEn}</div>
      </div>

      <ul style={{margin:'10px 0 0',paddingLeft:18,fontSize:13,lineHeight:1.55,color:'var(--mu)'}}>
       {(isHi?x.pointsHi:x.pointsEn).map((pt,i)=><li key={i} style={{marginBottom:3}}>{pt}</li>)}
      </ul>
     </motion.div>
    ))}
   </div>
  </>
 );
}

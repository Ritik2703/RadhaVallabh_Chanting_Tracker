import {useEffect,useRef,useState} from 'react';
import {useStore,useUI,useT,sod,countIn,soh} from './lib.js';
import {boom} from './ui.jsx';

const N=108;

function bell(){
 try{
  const A=new(window.AudioContext||window.webkitAudioContext)();
  const o=A.createOscillator(),g=A.createGain();
  o.frequency.value=880;
  o.connect(g);g.connect(A.destination);
  g.gain.setValueAtTime(.16,A.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,A.currentTime+1.4);
  o.start();o.stop(A.currentTime+1.4);
 }catch(e){}
}

export default function JaapMode(){
 const s=useStore(),t=useT(),wl=useRef(null);
 const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0];
 const b=s.bead||0;
 const v=s.voice||{mode:'tap',sensitivity:35,cooldown:1200,bell:true,haptic:true};
 const [paused,setPaused]=useState(false);
 const [lvl,setLvl]=useState(0);
 const [micErr,setMicErr]=useState('');
 const [heard,setHeard]=useState('');
 const lastTrigger=useRef(0);

 const setVoice=patch=>s.patch(st=>({voice:{...(st.voice||v),...patch}}));

 const bead=()=>{
  const st=useStore.getState();
  const cur=st.bead||0;
  const n=cur+1;
  if(n>=N){
   useStore.setState({bead:0});
   st.addRound(1);
   if(v.bell)bell();
   if(v.haptic&&navigator.vibrate)navigator.vibrate([60,40,60]);
   const h=soh(Date.now()),c=countIn(useStore.getState().rounds,h,h+36e5);
   if(c===st.target)boom(t('hourDone'));
  }else{
   useStore.setState({bead:n});
   if(v.haptic&&navigator.vibrate)navigator.vibrate(8);
  }
 };

 const close=()=>useUI.setState({jaap:false});

 useEffect(()=>{
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>wl.current=l).catch(()=>{})}catch(e){}
  const k=e=>{
   if(e.key==='Escape')close();
   else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();bead()}
  };
  window.addEventListener('keydown',k);
  return()=>{
   window.removeEventListener('keydown',k);
   try{wl.current&&wl.current.release()}catch(e){}
  };
 });

 // Sound-level mic auto-count
 useEffect(()=>{
  if(v.mode!=='mic'||paused){setLvl(0);return}
  let dead=false,raf=0,stream=null,ctx=null;
  setMicErr('');
  (async()=>{
   try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(dead){stream.getTracks().forEach(tr=>tr.stop());return}
    ctx=new(window.AudioContext||window.webkitAudioContext)();
    const src=ctx.createMediaStreamSource(stream);
    const an=ctx.createAnalyser();
    an.fftSize=256;
    src.connect(an);
    const buf=new Uint8Array(an.frequencyBinCount);
    const loop=()=>{
     if(dead)return;
     an.getByteFrequencyData(buf);
     let sum=0;
     for(let i=0;i<buf.length;i++)sum+=buf[i];
     const avg=Math.min(100,Math.round((sum/buf.length)/1.4));
     setLvl(avg);
     const now=Date.now();
     if(avg>=v.sensitivity&&now-lastTrigger.current>=v.cooldown){
      lastTrigger.current=now;
      bead();
     }
     raf=requestAnimationFrame(loop);
    };
    loop();
   }catch(e){
    if(!dead)setMicErr(t('micErr'));
   }
  })();
  return()=>{
   dead=true;
   cancelAnimationFrame(raf);
   if(stream)stream.getTracks().forEach(tr=>tr.stop());
   if(ctx)ctx.close().catch(()=>{});
  };
 },[v.mode,paused,v.sensitivity,v.cooldown]);

 // Web Speech auto-count
 useEffect(()=>{
  if(v.mode!=='speech'||paused){setHeard('');return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){setMicErr('Speech API unsupported in this browser');return}
  setMicErr('');
  let dead=false;
  const rec=new SR();
  rec.continuous=true;
  rec.interimResults=true;
  rec.lang=s.profile.lang==='hi'?'hi-IN':'en-IN';
  rec.onresult=ev=>{
   const res=ev.results[ev.results.length-1];
   const txt=res&&res[0]?res[0].transcript.trim():'';
   if(txt)setHeard(txt.slice(-28));
   const now=Date.now();
   if(now-lastTrigger.current>=v.cooldown){
    lastTrigger.current=now;
    bead();
   }
  };
  rec.onerror=e=>{
   if(e.error==='not-allowed')setMicErr(t('micErr'));
  };
  rec.onend=()=>{if(!dead)try{rec.start()}catch(e){}};
  try{rec.start()}catch(e){}
  return()=>{dead=true;try{rec.stop()}catch(e){}};
 },[v.mode,paused,v.cooldown,s.profile.lang]);

 const R=128;
 const todayCount=s.rounds.filter(r=>r.ts>=sod(Date.now())).length;

 return (
  <div className="over" onClick={bead}>
   <div className="mala-top" onClick={e=>e.stopPropagation()}>
    <div className="row" style={{gap:6,flex:'none'}}>
     <button className={'chip'+(v.bell?' on':'')} onClick={()=>setVoice({bell:!v.bell})} title="Bell">🔔</button>
     <button className={'chip'+(v.haptic?' on':'')} onClick={()=>setVoice({haptic:!v.haptic})} title="Vibrate">📳</button>
    </div>
    <div className="seg" style={{margin:0}}>
     {[['tap',t('tapMode')],['mic','🎙 '+t('micMode')],['speech','🗣 '+t('speechMode')]].map(([id,lbl])=>(
      <button key={id} className={v.mode===id?'on':''} onClick={()=>{setPaused(false);setVoice({mode:id})}}>{lbl}</button>
     ))}
    </div>
    <button className="chip" onClick={close} aria-label="Close">✕</button>
   </div>

   <div style={{position:'relative',width:'min(330px,84vw)',aspectRatio:'1'}}>
    <svg viewBox="0 0 320 320" style={{width:'100%',height:'100%'}}>
     {Array.from({length:N},(_,i)=>{
      const a=i/N*2*Math.PI-Math.PI/2;
      const done=i<b;
      return (
       <circle
        key={i}
        cx={160+R*Math.cos(a)}
        cy={160+R*Math.sin(a)}
        r={done?5.2:3.5}
        fill={done?'var(--gold)':'var(--ring-track)'}
        style={{transition:'all .15s',filter:done?'drop-shadow(0 0 5px var(--saf))':'none'}}
       />
      );
     })}
    </svg>
    <div className="ringin">
     <div className="big" style={{fontSize:'clamp(54px,15vw,82px)'}}>{b}</div>
     <div className="sub">/ {N} {t('beads')}</div>
     <div style={{marginTop:6}} className="sub">× {todayCount} {t('today').toLowerCase()}</div>
    </div>
   </div>

   <div className="mantra" style={{marginTop:14}}>{m&&m.text}</div>

   {v.mode!=='tap'?(
    <div className="card mala-ctrl" onClick={e=>e.stopPropagation()}>
     {micErr?<div className="sub" style={{color:'var(--rose)',marginBottom:8}}>{micErr}</div>:(
      <div className="row" style={{alignItems:'center',marginBottom:8}}>
       <span className="sub">{paused?t('micPaused'):t('micListening')}</span>
       {v.mode==='mic'&&(
        <div className="bar" style={{flex:2,margin:0}}>
         <i style={{width:lvl+'%',background:lvl>=v.sensitivity?'var(--ok)':'var(--grad)'}}/>
        </div>
       )}
       {v.mode==='speech'&&heard&&<span className="sub" style={{fontStyle:'italic'}}>“{heard}”</span>}
       <button className="chip" style={{flex:'none'}} onClick={()=>setPaused(!paused)}>{paused?'▶':'⏸'}</button>
      </div>
     )}
     {v.mode==='mic'&&(
      <div className="row" style={{alignItems:'center',gap:8}}>
       <span className="sub" style={{flex:'none'}}>{t('sensitivity')}: {v.sensitivity}</span>
       <input type="range" min="10" max="80" value={v.sensitivity} onChange={e=>setVoice({sensitivity:+e.target.value})}/>
      </div>
     )}
     <div className="row" style={{alignItems:'center',gap:8,marginTop:6}}>
      <span className="sub" style={{flex:'none'}}>{t('cooldown')}: {v.cooldown}</span>
      <input type="range" min="400" max="2500" step="100" value={v.cooldown} onChange={e=>setVoice({cooldown:+e.target.value})}/>
     </div>
    </div>
   ):(
    <div className="sub" style={{marginTop:10}}>{t('start')} · Space</div>
   )}
  </div>
 );
}

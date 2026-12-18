import {useEffect,useRef,useState} from 'react';
import {useStore,useUI,useT,sod,countIn,soh,PRESETS} from './lib.js';
import {boom} from './ui.jsx';

let audioCtx=null;
function getCtx(){
 if(!audioCtx&&typeof window!=='undefined'){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(AC)audioCtx=new AC();
 }
 if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
 return audioCtx;
}

function tickSound(){
 try{
  const A=getCtx();if(!A)return;
  const t=A.currentTime;
  const o=A.createOscillator(),g=A.createGain();
  o.type='triangle';
  o.frequency.setValueAtTime(220,t);
  o.frequency.exponentialRampToValueAtTime(95,t+0.032);
  g.gain.setValueAtTime(0.08,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+0.038);
  o.connect(g);g.connect(A.destination);
  o.start(t);o.stop(t+0.04);
 }catch(e){}
}

function bellSound(){
 try{
  const A=getCtx();if(!A)return;
  const t=A.currentTime;
  [[528,0.13,2.2],[1056,0.055,1.5],[1584,0.025,1.0]].forEach(([freq,amp,dur])=>{
   const o=A.createOscillator(),g=A.createGain();
   o.type='sine';
   o.frequency.setValueAtTime(freq,t);
   g.gain.setValueAtTime(amp,t);
   g.gain.exponentialRampToValueAtTime(0.0008,t+dur);
   o.connect(g);g.connect(A.destination);
   o.start(t);o.stop(t+dur+0.05);
  });
 }catch(e){}
}

function fmtDur(sec){
 const m=Math.floor(sec/60),s=sec%60;
 return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

export default function JaapMode(){
 const s=useStore(),t=useT(),wl=useRef(null);
 const m=s.mantras.find(x=>x.id===s.active)||s.mantras[0]||PRESETS[0];
 const N=Math.max(1,m?.beads||108);
 const b=Math.min(N-1,s.bead||0);
 const v={mode:'tap',sensitivity:35,cooldown:900,bell:true,tick:true,haptic:true,drone:false,speechMatch:false,keywords:'',...(s.voice||{})};

 const [paused,setPaused]=useState(false);
 const [lvl,setLvl]=useState(0);
 const [noiseFloor,setNoiseFloor]=useState(12);
 const [calibrating,setCalibrating]=useState(false);
 const [micErr,setMicErr]=useState('');
 const [heard,setHeard]=useState('');
 const [confirmExit,setConfirmExit]=useState(false);
 const [dim,setDim]=useState(false);
 const [elapsed,setElapsed]=useState(0);
 const [sessRounds,setSessRounds]=useState(0);

 const lastTrigger=useRef(0);
 const speakingRef=useRef(false);
 const calSamples=useRef([]);
 const calUntil=useRef(0);
 const sessionStart=useRef(Date.now());

 const setVoice=patch=>s.patch(st=>({voice:{...(st.voice||v),...patch}}));

 const bead=()=>{
  const st=useStore.getState();
  const cur=st.bead||0;
  const n=cur+1;
  if(n>=N){
   useStore.setState({bead:0});
   st.addRound(1);
   setSessRounds(r=>r+1);
   if(v.bell)bellSound();
   if(v.haptic&&navigator.vibrate)navigator.vibrate([60,40,60]);
   const h=soh(Date.now()),c=countIn(useStore.getState().rounds,h,h+36e5);
   if(c===st.target)boom(t('hourDone'));
  }else{
   useStore.setState({bead:n});
   if(v.tick)tickSound();
   if(v.haptic&&navigator.vibrate)navigator.vibrate(8);
  }
 };

 const undoBead=()=>{
  const cur=useStore.getState().bead||0;
  if(cur>0)useStore.setState({bead:cur-1});
 };

 const closeNow=()=>useUI.setState({jaap:false});
 const requestClose=()=>{if(b>0)setConfirmExit(true);else closeNow()};

 const startCalibration=()=>{
  calSamples.current=[];
  calUntil.current=Date.now()+1200;
  setCalibrating(true);
 };

 // Session timer
 useEffect(()=>{
  const iv=setInterval(()=>setElapsed(Math.floor((Date.now()-sessionStart.current)/1000)),1000);
  return()=>clearInterval(iv);
 },[]);

 // Soft Tanpura / Om drone (Sa-Pa-Sa harmonic hum)
 useEffect(()=>{
  if(!v.drone)return;
  const A=getCtx();if(!A)return;
  const filter=A.createBiquadFilter();
  filter.type='lowpass';
  filter.frequency.value=420;
  const master=A.createGain();
  master.gain.setValueAtTime(0.001,A.currentTime);
  master.gain.exponentialRampToValueAtTime(0.032,A.currentTime+1.2);
  filter.connect(master);
  master.connect(A.destination);
  const oscs=[
   [130.81,'triangle',0.5],
   [196.00,'sine',0.35],
   [261.63,'sine',0.25]
  ].map(([freq,type,vol])=>{
   const o=A.createOscillator(),g=A.createGain();
   o.type=type;o.frequency.value=freq;g.gain.value=vol;
   o.connect(g);g.connect(filter);o.start();
   return o;
  });
  return()=>{
   try{
    master.gain.exponentialRampToValueAtTime(0.0001,A.currentTime+0.3);
    setTimeout(()=>oscs.forEach(o=>{try{o.stop();o.disconnect()}catch(e){}}),350);
   }catch(e){}
  };
 },[v.drone]);

 useEffect(()=>{
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>wl.current=l).catch(()=>{})}catch(e){}
  const k=e=>{
   if(e.key==='Escape')requestClose();
   else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();bead()}
   else if(e.key==='Backspace'){e.preventDefault();undoBead()}
  };
  window.addEventListener('keydown',k);
  return()=>{
   window.removeEventListener('keydown',k);
   try{wl.current&&wl.current.release()}catch(e){}
  };
 });

 // Sound-level mic auto-count with auto-calibration & silence-gap envelope
 useEffect(()=>{
  if(v.mode!=='mic'||paused){setLvl(0);speakingRef.current=false;return}
  let dead=false,raf=0,stream=null,ctx=null;
  setMicErr('');
  startCalibration();
  (async()=>{
   try{
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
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
     if(now<calUntil.current){
      calSamples.current.push(avg);
     }else if(calSamples.current.length){
      const floor=Math.round(calSamples.current.reduce((a,c)=>a+c,0)/calSamples.current.length);
      calSamples.current=[];
      setNoiseFloor(floor);
      setCalibrating(false);
     }else{
      const thresh=Math.max(v.sensitivity,noiseFloor+12);
      if(!speakingRef.current&&avg>=thresh&&now-lastTrigger.current>=v.cooldown){
       speakingRef.current=true;
       lastTrigger.current=now;
       bead();
      }else if(speakingRef.current&&avg<thresh*0.72){
       speakingRef.current=false;
      }
     }
     raf=requestAnimationFrame(loop);
    };
    loop();
   }catch(e){
    if(!dead){setMicErr(t('micErr'));setCalibrating(false)}
   }
  })();
  return()=>{
   dead=true;
   cancelAnimationFrame(raf);
   if(stream)stream.getTracks().forEach(tr=>tr.stop());
   if(ctx)ctx.close().catch(()=>{});
  };
 },[v.mode,paused,v.sensitivity,v.cooldown,noiseFloor]);

 // Web Speech auto-count with optional mantra keyword matching
 useEffect(()=>{
  if(v.mode!=='speech'||paused){setHeard('');return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){setMicErr('Speech API unsupported in this browser — use Mic mode');return}
  setMicErr('');
  let dead=false;
  const rec=new SR();
  rec.continuous=true;
  rec.interimResults=true;
  rec.lang=s.profile.lang==='hi'?'hi-IN':'en-IN';
  const customKw=(v.keywords||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  const presetKw=(m?.keywords||[]).map(x=>x.toLowerCase());
  const allKw=[...new Set([...presetKw,...customKw])];

  rec.onresult=ev=>{
   const res=ev.results[ev.results.length-1];
   const txt=res&&res[0]?res[0].transcript.trim():'';
   if(txt)setHeard(txt.slice(-30));
   const now=Date.now();
   if(now-lastTrigger.current<v.cooldown)return;
   if(v.speechMatch&&allKw.length){
    const low=txt.toLowerCase();
    if(!allKw.some(kw=>low.includes(kw)))return;
   }
   lastTrigger.current=now;
   bead();
  };
  rec.onerror=e=>{if(e.error==='not-allowed')setMicErr(t('micErr'))};
  rec.onend=()=>{if(!dead)try{rec.start()}catch(e){}};
  try{rec.start()}catch(e){}
  return()=>{dead=true;try{rec.stop()}catch(e){}};
 },[v.mode,paused,v.cooldown,v.speechMatch,v.keywords,s.profile.lang,m?.id]);

 const R=128;
 const todayCount=s.rounds.filter(r=>r.ts>=sod(Date.now())).length;
 const effectiveThresh=Math.max(v.sensitivity,noiseFloor+12);
 const avgPace=sessRounds>0?Math.round(elapsed/sessRounds):0;

 return (
  <div className={'over'+(dim?' dim':'')} onClick={bead}>
   <div className="mala-top" onClick={e=>e.stopPropagation()}>
    <div className="row" style={{gap:5,flex:'none'}}>
     <button className={'chip'+(v.tick?' on':'')} style={{padding:'7px 10px'}} onClick={()=>setVoice({tick:!v.tick})} title="Bead tick">🪵</button>
     <button className={'chip'+(v.bell?' on':'')} style={{padding:'7px 10px'}} onClick={()=>setVoice({bell:!v.bell})} title="Bell" aria-label="Toggle bell">🔔</button>
     <button className={'chip'+(v.drone?' on':'')} style={{padding:'7px 10px'}} onClick={()=>setVoice({drone:!v.drone})} title="Tanpura drone">🎶</button>
     <button className={'chip'+(dim?' on':'')} style={{padding:'7px 10px'}} onClick={()=>setDim(!dim)} title="Night Dim">🌙</button>
    </div>
    <div className="seg" style={{margin:0}}>
     {[['tap',t('tapMode')],['mic','🎙 '+t('micMode')],['speech','🗣 '+t('speechMode')]].map(([id,lbl])=>(
      <button key={id} className={v.mode===id?'on':''} onClick={()=>{setPaused(false);setVoice({mode:id})}}>{lbl}</button>
     ))}
    </div>
    <button className="chip" onClick={requestClose} aria-label="Close">✕</button>
   </div>

   <div style={{position:'relative',width:'min(315px,80vw)',aspectRatio:'1'}}>
    <svg viewBox="0 0 320 320" style={{width:'100%',height:'100%'}}>
     {Array.from({length:N},(_,i)=>{
      const a=i/N*2*Math.PI-Math.PI/2;
      const done=i<b;
      const rDot=N>72?(done?5.0:3.3):(done?6.8:4.8);
      return (
       <circle
        key={i}
        cx={160+R*Math.cos(a)}
        cy={160+R*Math.sin(a)}
        r={rDot}
        fill={done?'var(--gold)':'var(--ring-track)'}
        style={{transition:'all .15s',filter:done?'drop-shadow(0 0 5px var(--saf))':'none'}}
       />
      );
     })}
    </svg>
    <div className="ringin">
     <div className="big" style={{fontSize:'clamp(52px,14vw,78px)'}}>{b}</div>
     <div className="sub">/ {N} {t('beads')}</div>
     <div style={{marginTop:4}} className="sub">× {todayCount} {t('today').toLowerCase()} · ⏱ {fmtDur(elapsed)}{avgPace>0?` (~${fmtDur(avgPace)}/rd)`:''}</div>
    </div>
   </div>

   <div className="mantra" style={{marginTop:10}}>{m&&m.text}</div>

   <div className="row" style={{justifyContent:'center',marginTop:10,gap:8}} onClick={e=>e.stopPropagation()}>
    <button className="chip" style={{flex:'none'}} disabled={b===0} onClick={undoBead}>↩ -1</button>
    <button className={'chip'+(v.haptic?' on':'')} style={{flex:'none'}} onClick={()=>setVoice({haptic:!v.haptic})}>📳</button>
   </div>

   {v.mode!=='tap'?(
    <div className="card mala-ctrl" onClick={e=>e.stopPropagation()}>
     {micErr?<div className="sub" style={{color:'var(--rose)',marginBottom:8}}>{micErr}</div>:(
      <div className="row" style={{alignItems:'center',marginBottom:8}}>
       <span className="sub">{calibrating?'Calibrating…':paused?t('micPaused'):t('micListening')}</span>
       {v.mode==='mic'&&(
        <div className="bar" style={{flex:2,margin:0}}>
         <i style={{width:lvl+'%',background:lvl>=effectiveThresh?'var(--ok)':'var(--grad)'}}/>
        </div>
       )}
       {v.mode==='speech'&&heard&&<span className="sub" style={{fontStyle:'italic'}}>“{heard}”</span>}
       <button className="chip" style={{flex:'none'}} onClick={()=>setPaused(!paused)}>{paused?'▶':'⏸'}</button>
      </div>
     )}
     {v.mode==='mic'&&(
      <>
       <div className="row" style={{alignItems:'center',gap:8}}>
        <span className="sub" style={{flex:'none'}}>{t('sensitivity')}: {v.sensitivity} (noise {noiseFloor})</span>
        <input type="range" min="10" max="80" value={v.sensitivity} onChange={e=>setVoice({sensitivity:+e.target.value})}/>
       </div>
       <button className="chip" style={{marginTop:6,fontSize:12,padding:'5px 10px'}} onClick={startCalibration}>🎚 {t('calibrate')}</button>
      </>
     )}
     {v.mode==='speech'&&(
      <div style={{marginBottom:6}}>
       <div className="row" style={{alignItems:'center',gap:6,marginBottom:6}}>
        <button className={'chip'+(!v.speechMatch?' on':'')} style={{fontSize:12,padding:'5px 10px'}} onClick={()=>setVoice({speechMatch:false})}>{t('anyVoice')}</button>
        <button className={'chip'+(v.speechMatch?' on':'')} style={{fontSize:12,padding:'5px 10px'}} onClick={()=>setVoice({speechMatch:true})}>{t('matchWords')}</button>
       </div>
       {v.speechMatch&&(
        <input className="in" style={{marginBottom:6,padding:'8px 10px',fontSize:12}} placeholder={t('keywordsPh')} value={v.keywords||''} onChange={e=>setVoice({keywords:e.target.value})}/>
       )}
      </div>
     )}
     <div className="row" style={{alignItems:'center',gap:8,marginTop:6}}>
      <span className="sub" style={{flex:'none'}}>{t('cooldown')}: {v.cooldown}</span>
      <input type="range" min="400" max="2500" step="100" value={v.cooldown} onChange={e=>setVoice({cooldown:+e.target.value})}/>
     </div>
    </div>
   ):(
    <div className="sub" style={{marginTop:8}}>{t('start')} · Space</div>
   )}

   {confirmExit&&(
    <div className="modal-bg" onClick={e=>{e.stopPropagation();setConfirmExit(false)}}>
     <div className="card" style={{width:'min(340px,92vw)',textAlign:'center'}} onClick={e=>e.stopPropagation()}>
      <div className="hi" style={{fontSize:18,marginBottom:6}}>{t('exitMalaQ')}</div>
      <div className="sub" style={{marginBottom:14}}>{b} / {N} {t('beads')}</div>
      <div className="row">
       <button className="btn g" onClick={()=>setConfirmExit(false)}>{t('keepGoing')}</button>
       <button className="btn" onClick={closeNow}>{t('exit')}</button>
      </div>
     </div>
    </div>
   )}
  </div>
 );
}

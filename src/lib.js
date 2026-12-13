import {useEffect,useState} from 'react';
import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {createClient} from '@supabase/supabase-js';

export const sb=createClient(
 'https://aswxfrzioexxnkytsejq.supabase.co',
 'sb_publishable_KAlxdlrU7SEpA11wDg46wQ_HihQb9-L'
);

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

export const PRESETS=[
 {id:'rv',name:'Radha Vallabh',text:'राधा वल्लभ श्री हरिवंश',beads:108,keywords:['radha','vallabh','harivansh','राधा','वल्लभ'],photo:'/radha-vallabh.jpg'},
 {id:'hk',name:'Hare Krishna',text:'हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे',beads:108,keywords:['hare','krishna','rama','हरे','कृष्ण','राम'],photo:''},
 {id:'rr',name:'Radhe Radhe',text:'राधे राधे',beads:108,keywords:['radhe','राधे'],photo:''},
 {id:'ons',name:'Om Namah Shivaya',text:'ॐ नमः शिवाय',beads:108,keywords:['om','namah','shivaya','ॐ','शिवाय'],photo:''},
 {id:'jsr',name:'Jai Shri Ram',text:'जय श्री राम',beads:108,keywords:['jai','ram','shri','राम'],photo:''},
 {id:'gur',name:'Waheguru',text:'ਵਾਹਿਗੁਰੂ · वाहेगुरु',beads:108,keywords:['waheguru','satnam','वाहेगुरु'],photo:''},
 {id:'subhan',name:'SubhanAllah',text:'سُبْحَانَ ٱللَّٰهِ · SubhanAllah',beads:33,keywords:['subhanallah','subhan','allah'],photo:''},
 {id:'alhamd',name:'Alhamdulillah',text:'ٱلْحَمْدُ لِلَّٰهِ · Alhamdulillah',beads:33,keywords:['alhamdulillah','alhamd'],photo:''},
 {id:'allahu',name:'Allahu Akbar',text:'ٱللَّٰهُ أَكْبَرُ · Allahu Akbar',beads:33,keywords:['allahu','akbar'],photo:''},
 {id:'rosary',name:'Jesus Prayer / Rosary',text:'Lord Jesus Christ, have mercy',beads:50,keywords:['jesus','lord','mary','amen','mercy'],photo:''},
 {id:'buddhist',name:'Om Mani Padme Hum',text:'ॐ मणि पद्मे हूँ',beads:108,keywords:['om','mani','padme','hum'],photo:''},
 {id:'jain',name:'Navkar Mantra',text:'णमो अरिहंताणं · Navkar',beads:108,keywords:['namo','arihantanam','navkar','णमो'],photo:''}
];

export const TASKS=[
 ['wake','Early Rise / Brahma Muhurat','🌅'],
 ['snan','Cleanse / Bath','🚿'],
 ['jap','Chanting Goal (auto)','📿'],
 ['vani','Scripture / Reading','📖'],
 ['granth','Deep Study','📚'],
 ['satsang','Satsang / Sermon / Audio','🎧'],
 ['nitya','Daily Prayer','🙏'],
 ['seva','Seva / Service','🪔'],
 ['daan','Charity / Daan','🤲']
].map(([id,n,e])=>({id,n,e}));

export const SAMPRADAYAS=[
 {id:'rv',name:'Radha Vallabh / Haridasi',nameHi:'राधावल्लभ / हरिदासी',greetEn:'Radhe Radhe',greetHi:'राधे राधे',icon:'🪷',mantraId:'rv',beads:108,hourT:10,dayT:100,showEkadashi:true,showAshtayam:true,
  extraTasks:[['vani','Hit Chaurasi / Vani Path','📖'],['seva','Ashtayam Seva / Aarti','🪔']],sampleGranth:'हित चौरासी (Hit Chaurasi)'},
 {id:'gaudiya',name:'Gaudiya / ISKCON',nameHi:'गौड़ीय / इस्कॉन',greetEn:'Hare Krishna',greetHi:'हरे कृष्ण',icon:'🪷',mantraId:'hk',beads:108,hourT:4,dayT:16,showEkadashi:true,showAshtayam:false,
  extraTasks:[['vani','Bhagavad Gita / Bhagavatam','📖'],['nitya','4 Regulative Principles','🪷']],sampleGranth:'Shrimad Bhagavatam'},
 {id:'shaiv',name:'Shaiv / Sanatan',nameHi:'शैव / सनातन',greetEn:'Om Namah Shivaya',greetHi:'ॐ नमः शिवाय',icon:'🔱',mantraId:'ons',beads:108,hourT:5,dayT:21,showEkadashi:true,showAshtayam:false,
  extraTasks:[['vani','Rudrashtakam / Shiv Chalisa','📖'],['seva','Jal / Bilva Abhishek','🪔']],sampleGranth:'Shri Shiv Mahapuran'},
 {id:'sikh',name:'Gurmat / Sikh',nameHi:'गुरमत / सिख',greetEn:'Waheguru Ji',greetHi:'वाहेगुरु जी',icon:'🪯',mantraId:'gur',beads:108,hourT:5,dayT:25,showEkadashi:false,showAshtayam:false,
  extraTasks:[['vani','Nitnem (Japji Sahib)','📖'],['seva','Langar / Nishkam Seva','🤲']],sampleGranth:'Shri Guru Granth Sahib Ji'},
 {id:'islam',name:'Islam (Tasbih / Dhikr)',nameHi:'इस्लाम (तस्बीह / ज़िक्र)',greetEn:'Assalamu Alaikum',greetHi:'अस्सलामु अलैकुम',icon:'☪️',mantraId:'subhan',beads:33,hourT:3,dayT:15,showEkadashi:false,showAshtayam:false,
  customTasks:[['wake','Fajr Prayer','🌅'],['snan','Wudu','🚿'],['jap','Tasbih / Dhikr Goal (auto)','📿'],['vani','Quran Recitation','📖'],['nitya','5 Daily Prayers (Salah)','🤲'],['satsang','Islamic Lecture / Bayan','🎧'],['daan','Sadaqah / Charity','🤲']],
  sampleGranth:'The Holy Quran'},
 {id:'christian',name:'Christian (Rosary / Prayer)',nameHi:'ईसाई (रोज़री / प्रार्थना)',greetEn:'Peace be with you',greetHi:'शांति आपके साथ हो',icon:'✝️',mantraId:'rosary',beads:50,hourT:2,dayT:10,showEkadashi:false,showAshtayam:false,
  customTasks:[['wake','Morning Devotion','🌅'],['jap','Rosary / Prayer Goal (auto)','📿'],['vani','Bible Reading','📖'],['nitya','Gratitude & Examen','🙏'],['satsang','Sermon / Worship','🎧'],['daan','Almsgiving / Charity','🤲']],
  sampleGranth:'The Holy Bible'},
 {id:'buddhist',name:'Buddhist (Mala / Mindfulness)',nameHi:'बौद्ध (माला / ध्यान)',greetEn:'Namo Buddhaya',greetHi:'नमो बुद्धाय',icon:'☸️',mantraId:'buddhist',beads:108,hourT:3,dayT:18,showEkadashi:false,showAshtayam:false,
  extraTasks:[['vani','Dhammapada / Sutra','📖'],['nitya','Meditation / Metta','🧘']],sampleGranth:'Dhammapada'},
 {id:'jain',name:'Jain (Navkar / Samayik)',nameHi:'जैन (नवकार / सामायिक)',greetEn:'Jai Jinendra',greetHi:'जय जिनेन्द्र',icon:'🕉️',mantraId:'jain',beads:108,hourT:3,dayT:18,showEkadashi:false,showAshtayam:false,
  extraTasks:[['vani','Samayik / Pratikraman','📖'],['seva','Ahimsa / Jeev Daya','🕊️']],sampleGranth:'Tattvartha Sutra'},
 {id:'general',name:'Universal / Mindfulness',nameHi:'सर्वभक्ति / ध्यान',greetEn:'Namaste',greetHi:'नमस्ते',icon:'✨',mantraId:'rr',beads:108,hourT:5,dayT:50,showEkadashi:false,showAshtayam:false,
  extraTasks:[],sampleGranth:'Daily Reflections'}
];

export const getTradition=id=>SAMPRADAYAS.find(x=>x.id===id)||SAMPRADAYAS[0];

export const ASHTAYAM=[
 {id:'mangala',en:'Mangala Aarti',hi:'मंगला आरती',time:'04:30 – 06:00',e:'🌅'},
 {id:'shringar',en:'Shringar Darshan',hi:'श्रृंगार दर्शन',time:'07:00 – 08:30',e:'🌸'},
 {id:'gwala',en:'Gwala / Bal Bhog',hi:'ग्वाल / बाल भोग',time:'09:00 – 10:30',e:'🥛'},
 {id:'rajbhog',en:'Rajbhog Seva',hi:'राजभोग सेवा',time:'11:30 – 12:30',e:'🍛'},
 {id:'utthapan',en:'Utthapan',hi:'उत्थापन',time:'15:30 – 16:30',e:'🪷'},
 {id:'bhog',en:'Sandhya Bhog',hi:'संध्या भोग',time:'17:00 – 18:00',e:'🍎'},
 {id:'sandhya',en:'Sandhya Aarti',hi:'संध्या आरती',time:'18:30 – 19:30',e:'🪔'},
 {id:'shayan',en:'Shayan Seva',hi:'शयन सेवा',time:'20:30 – 21:30',e:'🌙'},
];

export const THEMES=[
 {id:'dark',en:'Vrindavan Night',hi:'वृंदावन रात्रि',swatches:['#120a2e','#ff7a18','#ff3d81']},
 {id:'light',en:'Mathura Morning',hi:'मथुरा प्रभात',swatches:['#fff1d6','#ffd3ea','#ff7a18']},
 {id:'brahma',en:'Brahmamuhurta',hi:'ब्रह्ममुहूर्त',swatches:['#071124','#1e3a5f','#f5c542']},
 {id:'tulsi',en:'Tulsi & Sandalwood',hi:'तुलसी एवं चंदन',swatches:['#f4efe6','#2d6a4f','#c97b3e']},
];

export const resizeImg=f=>new Promise(res=>{
 const r=new FileReader();
 r.onload=()=>{
  const i=new Image();
  i.onload=()=>{
   const k=Math.min(1,640/i.width),c=document.createElement('canvas');
   c.width=i.width*k;c.height=i.height*k;
   c.getContext('2d').drawImage(i,0,0,c.width,c.height);
   res(c.toDataURL('image/jpeg',.8));
  };
  i.src=r.result;
 };
 r.readAsDataURL(f);
});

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
 if(v1Data.sd&&typeof v1Data.sd==='object'){
  if(v1Data.sd.log&&typeof v1Data.sd.log==='object')patch.log=v1Data.sd.log;
  if(Array.isArray(v1Data.sd.notes))patch.notes=v1Data.sd.notes;
 }
 return {rounds,patch};
}

const base={
 profile:{name:'',lang:'en',theme:'dark',sampradaya:'rv',showEkadashi:true,showAshtayam:true,heroOpen:false,calm:false,onboarded:false},
 mantras:[],
 active:null,
 target:10,
 dayTargets:[100,100,100,100,100,100,100],
 wake:5,
 sleep:22,
 tasks:TASKS,
 log:{},
 notes:[],
 granths:[],
 ashtayam:{},
 satsangLog:[],
 wakeLog:{},
 ekadashiLog:{},
 sankalp:{title:'',target:0,startTs:0,endDate:''},
 reminders:{enabled:false,hourly:true,amritvela:'05:00'},
 voice:{mode:'tap',sensitivity:35,cooldown:900,bell:true,tick:true,haptic:true,drone:false,speechMatch:false,keywords:''},
 rounds:[],
 deleted:[],
 settingsAt:0,
 bead:0
};

const BLOB=['profile','mantras','active','target','dayTargets','wake','sleep','tasks','log','notes','granths','ashtayam','satsangLog','wakeLog','ekadashiLog','sankalp','reminders','voice'];

export const useStore=create(persist((set,get)=>({...base,
 patch:p=>{set(typeof p==='function'?p(get()):p);set({settingsAt:Date.now()});sync.soon()},
 addRound(count=1){
  const n=Math.max(1,Math.min(108,count));
  const now=Date.now();
  set(s=>{
   const added=Array.from({length:n},(_,i)=>({id:uid(),ts:now+i,m:s.active,s:0}));
   return {rounds:[...s.rounds,...added]};
  });
  sync.soon();
 },
 addRoundAt(ts,count=1,mantraId=null){
  const n=Math.max(1,Math.min(200,count));
  set(s=>{
   const m=mantraId||s.active||'rv';
   const added=Array.from({length:n},(_,i)=>({id:uid(),ts:ts+i,m,s:0}));
   return {rounds:[...s.rounds,...added].sort((a,b)=>a.ts-b.ts)};
  });
  sync.soon();
 },
 deleteRoundById(id){
  const s=get(),r=s.rounds.find(x=>x.id===id);
  if(!r)return;
  set({rounds:s.rounds.filter(x=>x.id!==id),deleted:r.s?[...s.deleted,r.id]:s.deleted});
  sync.soon();
 },
 undo(){
  const s=get(),r=s.rounds[s.rounds.length-1];
  if(!r)return;
  set({rounds:s.rounds.slice(0,-1),deleted:r.s?[...s.deleted,r.id]:s.deleted});
  sync.soon();
 },
 reset(){set({...base})}
}),{name:'jaap-v2'}));

export const useUI=create(()=>({tab:'home',jaap:false,toast:null,user:null,auth:false,recovery:false,canInstall:false,status:''}));

let toastTm;
export const toast=text=>{
 clearTimeout(toastTm);
 useUI.setState({toast:{text,k:Date.now()}});
 toastTm=setTimeout(()=>useUI.setState({toast:null}),3200);
};

export function useNow(ms=15000){
 const [n,setN]=useState(Date.now());
 useEffect(()=>{const i=setInterval(()=>setN(Date.now()),ms);return()=>clearInterval(i)},[ms]);
 return n;
}

let tm;
export const sync={
 soon(){clearTimeout(tm);tm=setTimeout(()=>sync.run(),1500)},
 async user(){const {data}=await sb.auth.getSession();return data.session&&data.session.user},
 async run(){
  const u=await sync.user();if(!u||!navigator.onLine)return;
  const st=useStore.getState();
  try{
   const un=st.rounds.filter(r=>!r.s);
   for(let i=0;i<un.length;i+=500){
    const {error}=await sb.from('rounds').upsert(un.slice(i,i+500).map(r=>({id:r.id,user_id:u.id,ts:new Date(r.ts).toISOString(),m:r.m})));
    if(error)throw error;
   }
   if(un.length){
    const ids=new Set(un.map(r=>r.id));
    useStore.setState(s=>({rounds:s.rounds.map(r=>ids.has(r.id)?{...r,s:1}:r)}));
   }
   if(st.deleted.length){
    await sb.from('rounds').delete().in('id',st.deleted);
    useStore.setState({deleted:[]});
   }
   const data={};BLOB.forEach(k=>data[k]=st[k]);
   const {error}=await sb.from('user_settings').upsert({user_id:u.id,data,updated_at:new Date(st.settingsAt||Date.now()).toISOString()});
   if(error)throw error;
   useUI.setState({status:'synced'});
  }catch(e){useUI.setState({status:'error'})}
 },
 async pull(){
  const u=await sync.user();if(!u)return;
  try{
   const {data:row}=await sb.from('user_settings').select('data,updated_at').eq('user_id',u.id).maybeSingle();
   if(row&&new Date(row.updated_at).getTime()>useStore.getState().settingsAt){
    const d={};BLOB.forEach(k=>{if(row.data[k]!==undefined)d[k]=row.data[k]});
    useStore.setState({...d,settingsAt:new Date(row.updated_at).getTime()});
   }
   let all=[],from=0;
   for(;;){
    const {data,error}=await sb.from('rounds').select('id,ts,m').eq('user_id',u.id).order('ts').range(from,from+999);
    if(error)throw error;
    all=all.concat(data);
    if(data.length<1000)break;
    from+=1000;
   }
   const ids=new Set(all.map(r=>r.id)),loc=useStore.getState().rounds,mine=new Set(loc.map(r=>r.id));
   const keep=loc.filter(r=>!r.s||ids.has(r.id)),add=all.filter(r=>!mine.has(r.id)).map(r=>({id:r.id,ts:new Date(r.ts).getTime(),m:r.m,s:1}));
   useStore.setState({rounds:keep.concat(add).sort((a,b)=>a.ts-b.ts)});
   if(!row&&useStore.getState().profile.onboarded)useStore.setState({settingsAt:Date.now()});
   await sync.run();
  }catch(e){useUI.setState({status:'error'})}
 },
 async importV1(){
  const u=await sync.user();
  if(!u)throw new Error('login');
  const {data:row,error}=await sb.from('jaap').select('data').eq('user_id',u.id).maybeSingle();
  if(error)throw error;
  if(!row||!row.data)return {count:0};
  const st=useStore.getState();
  const {rounds:imp,patch}=parseV1Import(row.data,st.active||'rv');
  const existingKeys=new Set(st.rounds.map(r=>`${Math.floor(r.ts/60000)}_${r.m}`));
  const fresh=imp.filter(r=>!existingKeys.has(`${Math.floor(r.ts/60000)}_${r.m}`));
  useStore.setState(s=>({
   ...patch,
   log:{...(patch.log||{}),...(s.log||{})},
   rounds:[...s.rounds,...fresh].sort((a,b)=>a.ts-b.ts),
   settingsAt:Date.now()
  }));
  await sync.run();
  return {count:fresh.length};
 }
};

const T={
 en:{
  greet:'Peace',hello:'Welcome',namePh:'Your name',next:'Continue',back:'Back',finish:'Begin my practice',
  mantraQ:'Which prayer or mantra do you chant?',mantraS:'Pick one or more. You can customize beads & text anytime.',custom:'Add your own',
  rhythm:'Your daily rhythm',hourT:'Rounds per hour',wake:'I wake at',sleep:'I rest at',dayT:'Rounds per day',
  thisHour:'This hour',of:'of',left:'left',hourDone:'Hour target complete! 🙏',dayDone:'Daily target complete! 🎉',
  rest:'Rest time',restS:'Your next hour target begins when you wake',prev:'Previous hour',met:'target met',missed:'missed',
  today:'Today',week:'This week',month:'This month',life:'Lifetime',mala:'Mala / Bead mode',undo:'Undo',add:'Add mantra',
  sadhana:'Practice',insights:'Insights',settings:'Settings',streak:'day streak',bestStreak:'Best streak',dailyAvg:'Daily avg',
  daanPh:'Charity / Daan ₹',monthDaan:'This month',notes:'Reflections & Notes',notesPh:'Key points from reading, sermon or satsang…',
  save:'Save',login:'Log in',signup:'Create account',email:'Email',pw:'Password (6+ characters)',forgot:'Forgot password?',
  logout:'Log out',local:'Continue without account',lang:'Language',theme:'Theme',mantras:'My Mantras / Prayers',targets:'Targets',
  account:'Account',install:'Install app',feedback:'Feedback',send:'Send',thanks:'Thank you! 🙏',peak:'Peak hours',focus:'Needs focus',
  empty:'Tap the glowing button each time you complete one round. Your journey starts here.',start:'Tap to count',beads:'beads',
  newPw:'Set a new password',reset:'Email me a reset link',sent:'Check your email',del:'Delete cloud data',
  cal:'Last 26 weeks',days14:'Last 14 days',byHour:'Average by hour',addTask:'Add a daily practice',exp:'Download backup',
  iosTip:'On iPhone: Share → Add to Home Screen',sync:'Synced',nosync:'Saved on device',
  minLeft:'m left in hour',tradition:'Faith / Tradition',traditionS:'Tailors greeting, bead count & daily practices',
  daily:'Daily',granth:'Scripture',ashtayam:'Ashtayam',satsang:'Journal',
  wakeLog:'Wake time today',brahmaBadge:'Early Rise',ekadashiToday:'Ekadashi Today',ekadashiNext:'Next Ekadashi',
  ekadashiVrat:'Observing Ekadashi Vrat',daysAway:'days away',tomorrow:'Tomorrow',panchang:'Ekadashi Calendar',
  addGranth:'Add Book / Scripture',granthTitle:'Book name',curPage:'Current',totPage:'Total',
  satsangSpeaker:'Speaker / Teacher',satsangTopic:'Topic / Chapter',satsangMins:'Mins',addSatsang:'Log Listening / Study',
  tapMode:'Tap',micMode:'Mic',speechMode:'Speech',sensitivity:'Sensitivity',cooldown:'Pause (ms)',
  micListening:'Listening…',micPaused:'Paused',micErr:'Microphone permission needed',
  calibrate:'Calibrate noise',matchWords:'Match mantra words',anyVoice:'Any voice',keywordsPh:'Keywords (comma separated)',
  mantraSplit:'By Mantra',shareCard:'Share Card',
  importV1:'Import from v1 (old version)',importV1Desc:'Bring over rounds, tasks & notes from the previous tracker',
  importOk:'Imported rounds from v1!',importNone:'No v1 data found for this account.',
  reminders:'Reminders (Browser / PWA)',enableNotif:'Enable Notifications',hourlyNudge:'Hourly target nudge (wake–sleep)',
  amritvelaTime:'Daily morning reminder time',
  testNotif:'Send test notification',notifNote:'Works while app is open/installed; background push needs server setup.',
  logPast:'Log past',logPastTitle:'Log Missed Rounds',date:'Date',hour:'Hour',count:'Rounds',
  exitMalaQ:'Exit mid-round?',keepGoing:'Keep chanting',exit:'Exit',
  delConfirmQ:'Delete all cloud data?',delConfirmD:'This removes your synced rounds and settings from the cloud. Your local device data stays until you log out.',cancel:'Cancel',confirmDel:'Yes, delete',
  privacy:'Privacy Policy',privacyTitle:'Privacy & Data Promise',
  privacyBody:'100% free, zero ads, and never sold. Your chanting rounds and reflections belong solely to you. Cloud sync uses row-level security (only your account can access your rows). You can export a JSON backup or delete your cloud data anytime.',
  featToggles:'Optional Tradition Features',showEk:'Show Ekadashi Calendar & Reminders',showAsh:'Show Ashtayam Seva (8-slot tracker)',
  calmMode:'Calm Mode (pause petals & pulse)',
  beadCount:'Beads per round',showPhoto:'Show photo',hidePhoto:'Hide photo',
  totalNaam:'mantras chanted',sankalp:'Sankalp (Resolution)',setSankalp:'Set Sankalp',sankalpTitlePh:'Goal (e.g. 40-day Chanting)',
  sankalpTargetPh:'Target rounds',sankalpEnd:'Target date',perDayNeeded:'/day needed',
  todayLog:'Today\'s log',noRoundsToday:'No rounds logged today yet.',sants:'Sants',santsSub:'Naam-Premi Saints & Wisdom',searchSants:'Search saint, region or shloka…'
 },
 hi:{
  greet:'नमस्ते',hello:'स्वागत है',namePh:'आपका नाम',next:'आगे',back:'पीछे',finish:'साधना शुरू करें',
  mantraQ:'आप कौन सा नाम / मंत्र जपते हैं?',mantraS:'एक या अधिक चुनें। मनके और टेक्स्ट कभी भी बदल सकते हैं।',custom:'अपना जोड़ें',
  rhythm:'आपकी दिनचर्या',hourT:'प्रति घंटा माला',wake:'मैं जागता हूँ',sleep:'मैं विश्राम करता हूँ',dayT:'प्रति दिन माला',
  thisHour:'यह घंटा',of:'में से',left:'बाकी',hourDone:'घंटे का लक्ष्य पूरा! 🙏',dayDone:'आज का लक्ष्य पूरा! 🎉',
  rest:'विश्राम का समय',restS:'जागने पर अगला लक्ष्य शुरू होगा',prev:'पिछला घंटा',met:'पूरा',missed:'अधूरा',
  today:'आज',week:'इस सप्ताह',month:'इस माह',life:'कुल',mala:'माला मोड',undo:'वापस',add:'मंत्र जोड़ें',
  sadhana:'साधना',insights:'विश्लेषण',settings:'सेटिंग',streak:'दिन लगातार',bestStreak:'सर्वश्रेष्ठ स्ट्रीक',dailyAvg:'दैनिक औसत',
  daanPh:'दान राशि ₹',monthDaan:'इस माह कुल',notes:'सत्संग व विचार नोट्स',notesPh:'सत्संग, ग्रंथ या प्रवचन की मुख्य बातें…',
  save:'सहेजें',login:'लॉग इन',signup:'खाता बनाएँ',email:'ईमेल',pw:'पासवर्ड (6+ अक्षर)',forgot:'पासवर्ड भूल गए?',
  logout:'लॉग आउट',local:'बिना खाते के चलाएँ',lang:'भाषा',theme:'थीम',mantras:'मेरे मंत्र / नाम',targets:'लक्ष्य',
  account:'खाता',install:'ऐप इंस्टॉल करें',feedback:'सुझाव',send:'भेजें',thanks:'धन्यवाद! 🙏',peak:'सर्वोत्तम घंटे',focus:'ध्यान दें',
  empty:'हर माला पूरी होने पर चमकते बटन को दबाएँ। आपकी यात्रा यहीं से शुरू होती है।',start:'गिनने के लिए दबाएँ',beads:'मनके',
  newPw:'नया पासवर्ड',reset:'रीसेट लिंक भेजें',sent:'ईमेल देखें',del:'क्लाउड डेटा हटाएँ',
  cal:'पिछले 26 सप्ताह',days14:'पिछले 14 दिन',byHour:'घंटे के अनुसार औसत',addTask:'नई साधना जोड़ें',exp:'बैकअप डाउनलोड',
  iosTip:'iPhone: Share → Add to Home Screen',sync:'सिंक हो गया',nosync:'डिवाइस पर सहेजा',
  minLeft:'मिनट बाकी',tradition:'परंपरा / धर्म',traditionS:'अभिवादन, मनके और दैनिक अभ्यास अपने मार्ग के अनुसार सेट करें',
  daily:'दैनिक',granth:'ग्रंथ',ashtayam:'अष्टयाम',satsang:'सत्संग',
  wakeLog:'आज जागने का समय',brahmaBadge:'ब्रह्ममुहूर्त',ekadashiToday:'आज एकादशी है',ekadashiNext:'अगली एकादशी',
  ekadashiVrat:'एकादशी व्रत रखा है',daysAway:'दिन बाकी',tomorrow:'कल',panchang:'एकादशी कैलेंडर',
  addGranth:'ग्रंथ / पुस्तक जोड़ें',granthTitle:'ग्रंथ का नाम',curPage:'वर्तमान',totPage:'कुल',
  satsangSpeaker:'वक्ता / संत',satsangTopic:'विषय / अध्याय',satsangMins:'मिनट',addSatsang:'सत्संग जोड़ें',
  tapMode:'टैप',micMode:'माइक',speechMode:'वाणी',sensitivity:'संवेदनशीलता',cooldown:'विराम (ms)',
  micListening:'सुन रहा है…',micPaused:'रुका हुआ',micErr:'माइक्रोफ़ोन अनुमति आवश्यक है',
  calibrate:'शोर कैलिब्रेट',matchWords:'मंत्र शब्द मिलाएँ',anyVoice:'कोई भी आवाज़',keywordsPh:'शब्द (कॉमा से अलग)',
  mantraSplit:'मंत्र के अनुसार',shareCard:'कार्ड साझा करें',
  importV1:'v1 (पुराने संस्करण) से डेटा लाएँ',importV1Desc:'पिछले ट्रैकर से माला, साधना और नोट्स इम्पोर्ट करें',
  importOk:'v1 से माला इम्पोर्ट हो गईं!',importNone:'इस खाते के लिए कोई v1 डेटा नहीं मिला।',
  reminders:'रिमाइंडर (ब्राउज़र / PWA)',enableNotif:'नोटिफिकेशन चालू करें',hourlyNudge:'प्रति घंटा लक्ष्य रिमाइंडर',
  amritvelaTime:'सुबह का दैनिक रिमाइंडर समय',
  testNotif:'टेस्ट नोटिफिकेशन भेजें',notifNote:'ऐप खुला/इंस्टॉल होने पर काम करता है; बैकग्राउंड पुश के लिए सर्वर सेटअप चाहिए।',
  logPast:'पिछला जोड़ें',logPastTitle:'छूटी हुई माला जोड़ें',date:'तारीख',hour:'घंटा',count:'माला संख्या',
  exitMalaQ:'माला बीच में बंद करें?',keepGoing:'जप जारी रखें',exit:'बाहर निकलें',
  delConfirmQ:'सारा क्लाउड डेटा हटाएँ?',delConfirmD:'इससे क्लाउड से आपकी सिंक की हुई माला और सेटिंग हट जाएँगी। डिवाइस का डेटा लॉग आउट करने तक रहेगा।',cancel:'रद्द करें',confirmDel:'हाँ, हटाएँ',
  privacy:'गोपनीयता नीति',privacyTitle:'गोपनीयता व डेटा वादा',
  privacyBody:'100% मुफ़्त, बिना विज्ञापन, और डेटा कभी बेचा नहीं जाता। आपकी माला और नोट्स केवल आपके हैं। क्लाउड सिंक में Row-Level Security है। आप कभी भी JSON बैकअप ले सकते हैं या क्लाउड डेटा हटा सकते हैं।',
  featToggles:'वैकल्पिक परंपरा सुविधाएँ',showEk:'एकादशी कैलेंडर दिखाएँ',showAsh:'अष्टयाम सेवा (8 पहर) दिखाएँ',
  calmMode:'शांत मोड (एनीमेशन कम करें)',
  beadCount:'प्रति माला मनके',showPhoto:'फ़ोटो दिखाएँ',hidePhoto:'फ़ोटो छुपाएँ',
  totalNaam:'नाम / मंत्र जपे गए',sankalp:'संकल्प (लक्ष्य)',setSankalp:'संकल्प सेट करें',sankalpTitlePh:'लक्ष्य (जैसे 40 दिन जप)',
  sankalpTargetPh:'कुल माला लक्ष्य',sankalpEnd:'अंतिम तिथि',perDayNeeded:'/दिन आवश्यक',
  todayLog:'आज की मालाएँ',noRoundsToday:'आज अभी कोई माला दर्ज नहीं हुई है।',sants:'संत वाणी',santsSub:'नाम-प्रेमी संत, परिचय व प्रसिद्ध श्लोक',searchSants:'संत, क्षेत्र या श्लोक खोजें…'
 }
};

export const useT=()=>{
 const l=useStore(s=>s.profile.lang);
 return k=>(T[l]||T.en)[k]||T.en[k]||k;
};

if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  window.__ip=e;
  useUI.setState({canInstall:true});
 });
}

import {motion} from 'framer-motion';
import confetti from 'canvas-confetti';
import {toast} from './lib.js';

export function Ring({v,max,size=220,stroke=15,done,children}){
 const r=(size-stroke)/2,c=2*Math.PI*r,p=Math.min(1,max?v/max:0);
 return (
  <div style={{width:size,height:size,position:'relative',margin:'0 auto'}}>
   <svg width={size} height={size} style={{transform:'rotate(-90deg)'}}>
    <defs>
     <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--gold)"/>
      <stop offset=".5" stopColor="var(--saf)"/>
      <stop offset="1" stopColor="var(--rose)"/>
     </linearGradient>
     <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--teal)"/>
      <stop offset="1" stopColor="#3ddc84"/>
     </linearGradient>
    </defs>
    <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke}/>
    <motion.circle
     cx={size/2}
     cy={size/2}
     r={r}
     fill="none"
     stroke={`url(#${done?'g2':'g1'})`}
     strokeWidth={stroke}
     strokeLinecap="round"
     strokeDasharray={c}
     initial={{strokeDashoffset:c}}
     animate={{strokeDashoffset:c*(1-p)}}
     transition={{type:'spring',stiffness:65,damping:16}}
     style={{filter:`drop-shadow(0 0 10px ${done?'var(--glow-ok)':'var(--glow-accent)'})`}}
    />
   </svg>
   <div className="ringin">{children}</div>
  </div>
 );
}

export const boom=(msg)=>{
 confetti({
  particleCount:130,
  spread:88,
  origin:{y:.62},
  colors:['#ffc23d','#ff7a18','#ff3d81','#19e3c4','#8b5cf6']
 });
 if(navigator.vibrate)navigator.vibrate([40,30,40]);
 toast(msg);
};

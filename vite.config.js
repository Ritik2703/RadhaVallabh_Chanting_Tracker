import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig({
 plugins:[
  react(),
  VitePWA({
   registerType:'autoUpdate',
   includeAssets:['radha-vallabh.jpg','icon-180.png'],
   manifest:{
    name:'Jaap & Sadhana',
    short_name:'Jaap',
    description:'Universal chanting, mala, tasbih, rosary & daily spiritual practice tracker',
    theme_color:'#120a2e',
    background_color:'#120a2e',
    display:'standalone',
    orientation:'portrait',
    start_url:'/',
    icons:[
     {src:'icon-192.png',sizes:'192x192',type:'image/png'},
     {src:'icon-512.png',sizes:'512x512',type:'image/png'},
     {src:'icon-512-m.png',sizes:'512x512',type:'image/png',purpose:'maskable'}
    ]
   },
   workbox:{globPatterns:['**/*.{js,css,html,png,jpg,woff,woff2}']}
  })
 ],
 build:{
  rolldownOptions:{
   output:{
    manualChunks(id){
     if(id.includes('node_modules/@supabase'))return 'vendor-supabase';
     if(id.includes('node_modules/framer-motion'))return 'vendor-motion';
     if(id.includes('node_modules/react'))return 'vendor-react';
    }
   }
  }
 }
});

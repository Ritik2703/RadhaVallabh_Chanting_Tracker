// Ekadashi dates for India (IST). Each row: [smartaDate, vaishnavaDate, English, Hindi, paksha, paranaSmarta, paranaVaishnava, crossChecked]
// crossChecked=1 means the date(s) were compared against Drik Panchang style sources. Other rows come from the original table and
// still need a manual check against a trusted panchang before relying on them. Update this list every year.
export const VAISHNAVA_TRADITIONS=['rv','gaudiya'];
const RAW=[
 ['2026-12-20','2026-12-20','Mokshada Ekadashi','मोक्षदा एकादशी','Shukla','Parana: 21 Dec morning','Parana: 21 Dec morning',1],
 ['2027-01-02','2027-01-03','Saphala Ekadashi','सफला एकादशी','Krishna','Parana next morning after sunrise (check your calendar)','Parana: 4 Jan 7:15–9:23 AM',1],
 ['2027-01-18','2027-01-19','Pausha Putrada Ekadashi','पौष पुत्रदा एकादशी','Shukla','Parana: 19 Jan afternoon (Vaishnava: 19 Jan)','Parana next morning after sunrise (check your calendar)',0],
 ['2027-02-02','2027-02-02','Shattila Ekadashi','षट्तिला एकादशी','Krishna','Parana: 3 Feb 7:12–9:28 AM','Parana: 3 Feb 7:12–9:28 AM',1],
 ['2027-02-17','2027-02-17','Jaya Ekadashi','जया एकादशी','Shukla','Parana: 18 Feb 7:05–9:24 AM','Parana: 18 Feb 7:05–9:24 AM',1],
 ['2027-03-03','2027-03-04','Vijaya Ekadashi','विजया एकादशी','Krishna','Parana next morning after sunrise (check your calendar)','Parana: 5 Mar 6:55–9:17 AM',1],
 ['2027-03-18','2027-03-19','Amalaki Ekadashi','आमलकी एकादशी','Shukla','Parana: 19 Mar 7:13–9:08 AM','Parana next morning after sunrise (check your calendar)',1],
 ['2027-04-02','2027-04-03','Papmochani Ekadashi','पापमोचनी एकादशी','Krishna','Parana: 3 Apr afternoon','Parana next morning after sunrise (check your calendar)',1],
 ['2027-04-17','2027-04-17','Kamada Ekadashi','कामदा एकादशी','Shukla','Parana: 18 Apr 6:19–7:42 AM','Parana: 18 Apr 6:19–7:42 AM',0],
 ['2027-05-02','2027-05-02','Varuthini Ekadashi','वरुथिनी एकादशी','Krishna','Parana: 3 May 6:09–8:44 AM','Parana: 3 May 6:09–8:44 AM',0],
 ['2027-05-16','2027-05-16','Mohini Ekadashi','मोहिनी एकादशी','Shukla','Parana: 17 May 6:03–8:40 AM','Parana: 17 May 6:03–8:40 AM',0],
 ['2027-06-01','2027-06-01','Apara Ekadashi','अपरा एकादशी','Krishna','Parana: 2 Jun 6:00–8:29 AM','Parana: 2 Jun 6:00–8:29 AM',0],
 ['2027-06-14','2027-06-14','Nirjala Ekadashi','निर्जला एकादशी','Shukla','Parana: 15 Jun 8:14–8:40 AM','Parana: 15 Jun 8:14–8:40 AM',0],
 ['2027-06-30','2027-06-30','Yogini Ekadashi','योगिनी एकादशी','Krishna','Parana: 1 Jul 6:04–8:43 AM','Parana: 1 Jul 6:04–8:43 AM',0],
 ['2027-07-14','2027-07-14','Devshayani Ekadashi','देवशयनी एकादशी','Shukla','Parana: 15 Jul 6:09–8:47 AM','Parana: 15 Jul 6:09–8:47 AM',0],
 ['2027-07-29','2027-07-29','Kamika Ekadashi','कामिका एकादशी','Krishna','Parana: 30 Jul afternoon','Parana: 30 Jul afternoon',0],
 ['2027-08-12','2027-08-12','Shravana Putrada Ekadashi','श्रावण पुत्रदा एकादशी','Shukla','Parana: 13 Aug afternoon','Parana: 13 Aug afternoon',0],
 ['2027-08-28','2027-08-28','Aja Ekadashi','अजा एकादशी','Krishna','Parana: 29 Aug 6:22–8:53 AM','Parana: 29 Aug 6:22–8:53 AM',0],
 ['2027-09-11','2027-09-11','Parivartini Ekadashi','परिवर्तिनी एकादशी','Shukla','Parana: 12 Sep 6:25–8:53 AM','Parana: 12 Sep 6:25–8:53 AM',0],
 ['2027-09-26','2027-09-26','Indira Ekadashi','इंदिरा एकादशी','Krishna','Parana: 27 Sep 6:28–8:52 AM','Parana: 27 Sep 6:28–8:52 AM',0],
 ['2027-10-11','2027-10-11','Papankusha Ekadashi','पापांकुशा एकादशी','Shukla','Parana: 12 Oct 6:31–8:52 AM','Parana: 12 Oct 6:31–8:52 AM',0],
 ['2027-10-25','2027-10-25','Rama Ekadashi','रमा एकादशी','Krishna','Parana: 26 Oct 8:47–8:54 AM','Parana: 26 Oct 8:47–8:54 AM',0],
 ['2027-11-10','2027-11-10','Devutthana Ekadashi','देवुत्थान एकादशी','Shukla','Parana: 11 Nov 6:43–8:59 AM','Parana: 11 Nov 6:43–8:59 AM',0],
 ['2027-11-24','2027-11-24','Utpanna Ekadashi','उत्पन्ना एकादशी','Krishna','Parana: 25 Nov 6:51–9:04 AM','Parana: 25 Nov 6:51–9:04 AM',0],
 ['2027-12-09','2027-12-09','Mokshada Ekadashi','मोक्षदा एकादशी','Shukla','Parana: 10 Dec afternoon','Parana: 10 Dec afternoon',0],
 ['2027-12-23','2027-12-23','Saphala Ekadashi','सफला एकादशी','Krishna','Parana: 24 Dec 7:08–9:20 AM','Parana: 24 Dec 7:08–9:20 AM',0],
];

export function ekadashiList(tradition){
 const vai=VAISHNAVA_TRADITIONS.includes(tradition);
 // returns [date, en, hi, paksha, parana, crossChecked]
 return RAW.map(([s,v,en,hi,pk,ps,pv,ok])=>[vai?v:s,en,hi,pk,vai?pv:ps,ok===1]);
}
export const EKADASHIS=ekadashiList('general');

export function isoDate(ts){
 const d=new Date(ts);
 const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
}

export function getNextEkadashi(now=Date.now(),tradition='general'){
 const today=isoDate(now);
 const todayMs=new Date(today+'T00:00:00').getTime();
 for(const [date,en,hi,paksha,parana,verified] of ekadashiList(tradition)){
  if(date>=today){
   const diff=Math.round((new Date(date+'T00:00:00').getTime()-todayMs)/864e5);
   return {date,en,hi,paksha,parana,verified,daysLeft:diff,isToday:diff===0};
  }
 }
 return null;
}

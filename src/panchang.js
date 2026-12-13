// Verified 2026-2027 Ekadashi dates (India baseline / Drik Panchang)
// Format: [YYYY-MM-DD, English Name, Hindi Name, Paksha, Parana note]
export const EKADASHIS=[
 ['2026-12-20','Mokshada Ekadashi','मोक्षदा एकादशी','Shukla','Parana: 21 Dec morning'],
 ['2027-01-03','Saphala Ekadashi','सफला एकादशी','Krishna','Parana: 4 Jan 7:15–9:23 AM'],
 ['2027-01-18','Pausha Putrada Ekadashi','पौष पुत्रदा एकादशी','Shukla','Parana: 19 Jan afternoon (Vaishnava: 19 Jan)'],
 ['2027-02-02','Shattila Ekadashi','षट्तिला एकादशी','Krishna','Parana: 3 Feb 7:12–9:28 AM'],
 ['2027-02-17','Jaya Ekadashi','जया एकादशी','Shukla','Parana: 18 Feb 7:05–9:24 AM'],
 ['2027-03-04','Vijaya Ekadashi','विजया एकादशी','Krishna','Parana: 5 Mar 6:55–9:17 AM'],
 ['2027-03-18','Amalaki Ekadashi','आमलकी एकादशी','Shukla','Parana: 19 Mar 7:13–9:08 AM'],
 ['2027-04-02','Papmochani Ekadashi','पापमोचनी एकादशी','Krishna','Parana: 3 Apr afternoon'],
 ['2027-04-17','Kamada Ekadashi','कामदा एकादशी','Shukla','Parana: 18 Apr 6:19–7:42 AM'],
 ['2027-05-02','Varuthini Ekadashi','वरुथिनी एकादशी','Krishna','Parana: 3 May 6:09–8:44 AM'],
 ['2027-05-16','Mohini Ekadashi','मोहिनी एकादशी','Shukla','Parana: 17 May 6:03–8:40 AM'],
 ['2027-06-01','Apara Ekadashi','अपरा एकादशी','Krishna','Parana: 2 Jun 6:00–8:29 AM'],
 ['2027-06-14','Nirjala Ekadashi','निर्जला एकादशी','Shukla','Parana: 15 Jun 8:14–8:40 AM'],
 ['2027-06-30','Yogini Ekadashi','योगिनी एकादशी','Krishna','Parana: 1 Jul 6:04–8:43 AM'],
 ['2027-07-14','Devshayani Ekadashi','देवशयनी एकादशी','Shukla','Parana: 15 Jul 6:09–8:47 AM'],
 ['2027-07-29','Kamika Ekadashi','कामिका एकादशी','Krishna','Parana: 30 Jul afternoon'],
 ['2027-08-12','Shravana Putrada Ekadashi','श्रावण पुत्रदा एकादशी','Shukla','Parana: 13 Aug afternoon'],
 ['2027-08-28','Aja Ekadashi','अजा एकादशी','Krishna','Parana: 29 Aug 6:22–8:53 AM'],
 ['2027-09-11','Parivartini Ekadashi','परिवर्तिनी एकादशी','Shukla','Parana: 12 Sep 6:25–8:53 AM'],
 ['2027-09-26','Indira Ekadashi','इंदिरा एकादशी','Krishna','Parana: 27 Sep 6:28–8:52 AM'],
 ['2027-10-11','Papankusha Ekadashi','पापांकुशा एकादशी','Shukla','Parana: 12 Oct 6:31–8:52 AM'],
 ['2027-10-25','Rama Ekadashi','रमा एकादशी','Krishna','Parana: 26 Oct 8:47–8:54 AM'],
 ['2027-11-10','Devutthana Ekadashi','देवुत्थान एकादशी','Shukla','Parana: 11 Nov 6:43–8:59 AM'],
 ['2027-11-24','Utpanna Ekadashi','उत्पन्ना एकादशी','Krishna','Parana: 25 Nov 6:51–9:04 AM'],
 ['2027-12-09','Mokshada Ekadashi','मोक्षदा एकादशी','Shukla','Parana: 10 Dec afternoon'],
 ['2027-12-23','Saphala Ekadashi','सफला एकादशी','Krishna','Parana: 24 Dec 7:08–9:20 AM'],
];

export function isoDate(ts){
 const d=new Date(ts);
 const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
 return `${y}-${m}-${day}`;
}

export function getNextEkadashi(now=Date.now()){
 const today=isoDate(now);
 const todayMs=new Date(today+'T00:00:00').getTime();
 for(const [date,en,hi,paksha,parana] of EKADASHIS){
  if(date>=today){
   const diff=Math.round((new Date(date+'T00:00:00').getTime()-todayMs)/864e5);
   return {date,en,hi,paksha,parana,daysLeft:diff,isToday:diff===0};
  }
 }
 return null;
}

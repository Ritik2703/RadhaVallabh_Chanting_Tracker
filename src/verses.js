// Tradition-aware daily verses motivating Naam Jaap, Chanting & Brahma Muhurat
const VERSES={
 rv:[
  ['ब्राह्मे मुहूर्ते उत्तिष्ठेत् — उठकर पहला नाम प्रिया-प्रियतम का लो, पूरा दिन रस से भर जाएगा।','ब्राह्ममुहूर्त साधना'],
  ['कलियुग केवल नाम अधारा, सुमिरि सुमिरि नर उतरहिं पारा।','श्री रामचरितमानस'],
  ['राधा वल्लभ नाम की महिमा अपरम्पार — श्वास-श्वास में रसना से नाम जपो।','वृंदावन रस वाणी'],
  ['जोई जोई प्यारो करै सोई मोहि भावै — निरंतर नाम स्मरण ही सच्ची सेवा है।','श्री हित हरिवंश महाप्रभु'],
  ['भोर भये उठि नाम जपो, जब जगत सोवत है तब भजन का सच्चा फल मिलता है।','संत वाणी']
 ],
 gaudiya:[
  ['हरेर्नाम हरेर्नाम हरेर्नामैव केवलम् — कलियुग में नाम जप ही एकमात्र मार्ग है।','बृहन्नारदीय पुराण'],
  ['ब्रह्ममुहूर्त में किया गया एक माला जप, दिन के दस माला के समान शांत और फलदायी है।','भक्ति साधना'],
  ['कीर्तनीयः सदा हरिः — मन से सदा भगवान के पावन नाम का स्मरण करो।','श्री चैतन्य महाप्रभु'],
  ['तृणादपि सुनीचेन तरोरपि सहिष्णुना — विनम्र होकर निरंतर हरिनाम जपें।','शिक्षाष्टकम्']
 ],
 shaiv:[
  ['ब्राह्मे मुहूर्ते उत्तिष्ठेत् धर्मार्थौ चानुचिन्तयेत् — ब्रह्ममुहूर्त में उठकर शिव नाम जपें।','मनुस्मृति / शिव साधना'],
  ['ॐ नमः शिवाय — एक ही पञ्चाक्षर मंत्र मन के सारे अंधकार को हर लेता है।','शिव पञ्चाक्षर'],
  ['जपतः सर्वपापानि नश्यन्ति नात्र संशयः — निरंतर जप से भीतर की शक्ति जागती है।','शिव पुराण']
 ],
 sikh:[
  ['अमृत वेला सचु नाउ वडिआई वीचारु — भोर के अमृत वेले में सत्य नाम का सिमरन करो।','श्री गुरु नानक देव जी (जपुजी साहिब)'],
  ['प्रभ का सिमरनु सभ ते ऊचा — प्रभु का नाम सिमरन सबसे श्रेष्ठ है।','सुखमनी साहिब'],
  ['हरि को नामु जपि निर्मल होइ — नाम जपने से मन निर्मल होता है।','श्री गुरु ग्रंथ साहिब जी']
 ],
 islam:[
  ['Rise before dawn for remembrance — the quiet hours before sunrise carry the deepest barakah.','Morning Dhikr'],
  ['Verily, in the remembrance (Dhikr) of Allah do hearts find rest.','Quran 13:28'],
  ['Keep your tongue moist with the remembrance of Allah throughout the day.','Hadith — Tirmidhi']
 ],
 christian:[
  ['In the morning, Lord, You hear my voice; in the morning I lay my requests before You.','Psalm 5:3'],
  ['Pray without ceasing; in everything give thanks.','1 Thessalonians 5:17'],
  ['Be still, and know that I am God — begin your dawn in quiet prayer.','Psalm 46:10']
 ],
 buddhist:[
  ['Wake with the dawn, anchor the mind in one sacred mantra, and walk in compassion.','Morning Practice'],
  ['Better than a thousand hollow words is one word that brings peace.','Dhammapada 100'],
  ['Mindfulness is the path to the deathless; heedfulness never sleeps.','Dhammapada 21']
 ],
 jain:[
  ['ब्रह्ममुहूर्त में उठकर णमोकार मंत्र का स्मरण आत्मा को निर्मल करता है।','नवकार साधना'],
  ['णमो अरिहंताणं — निरंतर नवकार जप से कषाय शांत होते हैं।','जैन आगम'],
  ['Wake early in stillness, practice Samayik, and begin the day with Ahimsa.','Jain Sadhana']
 ],
 general:[
  ['Wake in the quiet before dawn — one focused round in stillness transforms the whole day.','Brahma Muhurat'],
  ['What you repeat with love and attention shapes your heart and peace of mind.','Chanting Wisdom'],
  ['One mindful breath and one sincere name can quiet the busiest day.','Daily Reflection']
 ]
};

export function getDailyVerse(sampradaya='rv',now=Date.now()){
 const list=VERSES[sampradaya]||VERSES.general;
 const dayIndex=Math.floor(now/864e5)%list.length;
 const [text,source]=list[dayIndex];
 return {text,source};
}

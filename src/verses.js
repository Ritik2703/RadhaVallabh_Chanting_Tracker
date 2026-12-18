// Tradition-aware daily verses motivating Naam Jaap, Chanting & Brahma Muhurat.
// Lines whose source says 'भावार्थ' are paraphrases, NOT quotations. Real scripture lines must be reviewed by a practitioner of that tradition
// (Gurbani is shown in Gurmukhi). English lines use public-domain (KJV) wording where possible.
const VERSES={
 rv:[
  ['ब्राह्मे मुहूर्ते उत्तिष्ठेत् — उठकर पहला नाम प्रिया-प्रियतम का लो, पूरा दिन रस से भर जाएगा।','भावार्थ (ब्राह्ममुहूर्त)'],
  ['कलियुग केवल नाम अधारा, सुमिरि सुमिरि नर उतरहिं पारा।','श्री रामचरितमानस'],
  ['राधा वल्लभ नाम की महिमा अपरम्पार — श्वास-श्वास में रसना से नाम जपो।','भावार्थ'],
  ['जोई जोई प्यारो करै सोई मोहि भावै। (भाव: निरंतर नाम स्मरण ही सच्ची सेवा है)','हित चौरासी — श्री हित हरिवंश महाप्रभु'],
  ['भोर भये उठि नाम जपो, जब जगत सोवत है तब भजन का सच्चा फल मिलता है।','भावार्थ']
 ],
 gaudiya:[
  ['हरेर्नाम हरेर्नाम हरेर्नामैव केवलम् — कलियुग में नाम जप ही एकमात्र मार्ग है।','बृहन्नारदीय पुराण'],
  ['ब्रह्ममुहूर्त का शांत समय जप के लिए बहुत अनुकूल माना गया है।','भावार्थ'],
  ['कीर्तनीयः सदा हरिः — मन से सदा भगवान के पावन नाम का स्मरण करो।','श्री चैतन्य महाप्रभु'],
  ['तृणादपि सुनीचेन तरोरपि सहिष्णुना — विनम्र होकर निरंतर हरिनाम जपें।','शिक्षाष्टकम्']
 ],
 shaiv:[
  ['ब्राह्मे मुहूर्ते बुध्येत धर्मार्थौ चानुचिन्तयेत्। (भाव: ब्रह्ममुहूर्त में उठकर नाम जपें)','मनुस्मृति 4.92'],
  ['ॐ नमः शिवाय — एक ही पञ्चाक्षर मंत्र मन के सारे अंधकार को हर लेता है।','भावार्थ'],
  ['निरंतर जप से मन के विकार शांत होते हैं और भीतर की शक्ति जागती है।','भावार्थ']
 ],
 sikh:[
  ['ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਸਚੁ ਨਾਉ ਵਡਿਆਈ ਵੀਚਾਰੁ ॥ (भाव: अमृत वेले में सच्चे नाम का सिमरन करो)','ਜਪੁਜੀ ਸਾਹਿਬ — ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ'],
  ['ਪ੍ਰਭ ਕਾ ਸਿਮਰਨੁ ਸਭ ਤੇ ਊਚਾ ॥ (भाव: प्रभु का सिमरन सबसे ऊँचा है)','ਸੁਖਮਨੀ ਸਾਹਿਬ'],
 ],
 islam:[
  ['Rise before dawn for remembrance — the quiet hours before sunrise carry the deepest barakah.','Morning Dhikr'],
  ['Verily, in the remembrance (Dhikr) of Allah do hearts find rest.','Quran 13:28'],
  ['Keep your tongue moist with the remembrance of Allah throughout the day.','Hadith — Tirmidhi']
 ],
 christian:[
  ['My voice shalt thou hear in the morning, O Lord; in the morning will I direct my prayer unto thee.','Psalm 5:3 (KJV)'],
  ['Pray without ceasing. In every thing give thanks.','1 Thessalonians 5:17–18 (KJV)'],
  ['Be still, and know that I am God — begin your dawn in quiet prayer.','Psalm 46:10']
 ],
 buddhist:[
  ['Wake with the dawn, anchor the mind in one sacred mantra, and walk in compassion.','Morning Practice'],
  ['Better than a thousand hollow words is one word that brings peace.','Dhammapada 100'],
  ['Mindfulness is the path to the deathless; heedfulness never sleeps.','Dhammapada 21']
 ],
 jain:[
  ['ब्रह्ममुहूर्त में उठकर णमोकार मंत्र का स्मरण आत्मा को निर्मल करता है।','भावार्थ'],
  ['णमो अरिहंताणं — निरंतर नवकार जप से कषाय शांत होते हैं।','भावार्थ'],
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

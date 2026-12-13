// Tradition-aware daily sacred verses / reflections (1-line, authentic & serene)
const VERSES={
 rv:[
  ['जोई जोई प्यारो करै सोई मोहि भावै।','श्री हित हरिवंश महाप्रभु'],
  ['राधा वल्लभ नाम ही जीवन का आधार।','वृंदावन रस वाणी'],
  ['सेवा और सुमिरन से ही हृदय में वृंदावन बसता है।','साधना चिंतन'],
  ['मन को निरंतर प्रिया-प्रियतम के चरणों में लगाओ।','नित्य सत्संग']
 ],
 gaudiya:[
  ['तृणादपि सुनीचेन तरोरपि सहिष्णुना।','श्री चैतन्य महाप्रभु'],
  ['हरेर्नाम हरेर्नाम हरेर्नामैव केवलम्।','बृहन्नारदीय पुराण'],
  ['अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।','श्रीमद्भगवद्गीता ९.२२'],
  ['मनसा देहगेह में जो कुछ है, सब श्रीकृष्ण को अर्पित करो।','भक्ति सूत्र']
 ],
 shaiv:[
  ['ॐ नमः शिवाय — भीतर की शांति ही शिव है।','शिव साधना'],
  ['नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय।','शिव पञ्चाक्षर स्तोत्र'],
  ['अकर्ता, अभोक्ता, सदा शांत शिव रूप।','आत्मबोध']
 ],
 sikh:[
  ['ਨਾਨਕ ਨਾਮ ਚੜ੍ਹਦੀ ਕਲਾ, ਤੇਰੇ ਭਾਣੇ ਸਰਬੱਤ ਦਾ ਭਲਾ।','ਗੁਰਬਾਣੀ'],
  ['ਜਿਨਿ ਪ੍ਰੇਮੁ ਕੀਓ ਤਿਨ ਹੀ ਪ੍ਰਭੁ ਪਾਇਓ।','ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ'],
  ['ਸਿਮਰਉ ਸਿਮਰਿ ਸਿਮਰਿ ਸੁਖੁ ਪਾਵਉ।','ਸੁਖਮਨੀ ਸਾਹਿਬ']
 ],
 islam:[
  ['Verily, in the remembrance of Allah do hearts find rest.','Quran 13:28'],
  ['Remember Me, and I will remember you.','Quran 2:152'],
  ['Speak good, or remain silent in remembrance.','Prophetic Wisdom']
 ],
 christian:[
  ['Be still, and know that I am God.','Psalm 46:10'],
  ['Pray without ceasing; in everything give thanks.','1 Thessalonians 5:17'],
  ['Peace I leave with you; my peace I give to you.','John 14:27']
 ],
 buddhist:[
  ['Peace comes from within. Do not seek it without.','Dhammapada'],
  ['Better than a thousand hollow words is one word that brings peace.','Dhammapada 100'],
  ['Mindfulness is the path to the deathless.','Dhammapada 21']
 ],
 jain:[
  ['अहिंसा परमो धर्मः — Live and let live in compassion.','Jain Agama'],
  ['णमो अरिहंताणं — Bowing to the pure, awakened soul.','Navkar Mantra'],
  ['Conquer anger by forgiveness, and pride by humility.','Dashavaikalika Sutra']
 ],
 general:[
  ['One mindful breath and one sincere name can quiet the whole day.','Daily Reflection'],
  ['Consistency in stillness transforms the heart.','Daily Reflection'],
  ['Begin again gently, with gratitude and presence.','Daily Reflection']
 ]
};

export function getDailyVerse(sampradaya='rv',now=Date.now()){
 const list=VERSES[sampradaya]||VERSES.general;
 const dayIndex=Math.floor(now/864e5)%list.length;
 const [text,source]=list[dayIndex];
 return {text,source};
}

// Gulf-friendly Arabic phrases. English is widely spoken in Dubai; these are for courtesy and backup.
export interface Phrase {
  id: string
  category: PhraseCategory
  en: string
  ar: string
  tr: string // transliteration
}

export const PHRASE_CATEGORIES = ["Basics", "Restaurant", "Taxi", "Shopping", "Emergency"] as const
export type PhraseCategory = (typeof PHRASE_CATEGORIES)[number]

export const PHRASES: Phrase[] = [
  // Basics
  { id: "b1", category: "Basics", en: "Hello (peace be upon you)", ar: "السلام عليكم", tr: "as-salāmu ʿalaykum" },
  { id: "b2", category: "Basics", en: "Reply to hello", ar: "وعليكم السلام", tr: "wa ʿalaykum as-salām" },
  { id: "b3", category: "Basics", en: "Good morning", ar: "صباح الخير", tr: "ṣabāḥ al-khayr" },
  { id: "b4", category: "Basics", en: "Good evening", ar: "مساء الخير", tr: "masāʾ al-khayr" },
  { id: "b5", category: "Basics", en: "Thank you", ar: "شكراً", tr: "shukran" },
  { id: "b6", category: "Basics", en: "Thank you very much", ar: "شكراً جزيلاً", tr: "shukran jazīlan" },
  { id: "b7", category: "Basics", en: "You're welcome", ar: "عفواً", tr: "ʿafwan" },
  { id: "b8", category: "Basics", en: "Please", ar: "من فضلك", tr: "min faḍlak" },
  { id: "b9", category: "Basics", en: "Yes / No", ar: "نعم / لا", tr: "naʿam / lā" },
  { id: "b10", category: "Basics", en: "Excuse me / sorry", ar: "لو سمحت", tr: "law samaḥt" },
  { id: "b11", category: "Basics", en: "Do you speak English?", ar: "هل تتكلم الإنجليزية؟", tr: "hal tatakallam al-ingilīziyya?" },
  { id: "b12", category: "Basics", en: "I don't understand", ar: "ما أفهم", tr: "mā afham" },
  { id: "b13", category: "Basics", en: "Goodbye", ar: "مع السلامة", tr: "maʿa as-salāma" },
  { id: "b14", category: "Basics", en: "God willing", ar: "إن شاء الله", tr: "in shāʾ allāh" },

  // Restaurant
  { id: "r1", category: "Restaurant", en: "A table for two, please", ar: "طاولة لشخصين من فضلك", tr: "ṭāwila li-shakhṣayn min faḍlak" },
  { id: "r2", category: "Restaurant", en: "The menu, please", ar: "القائمة من فضلك", tr: "al-qāʾima min faḍlak" },
  { id: "r3", category: "Restaurant", en: "Water, please", ar: "ماء من فضلك", tr: "māʾ min faḍlak" },
  { id: "r4", category: "Restaurant", en: "The bill, please", ar: "الحساب من فضلك", tr: "al-ḥisāb min faḍlak" },
  { id: "r5", category: "Restaurant", en: "Delicious!", ar: "لذيذ", tr: "ladhīdh" },
  { id: "r6", category: "Restaurant", en: "No spicy, please", ar: "بدون حار من فضلك", tr: "bidūn ḥārr min faḍlak" },
  { id: "r7", category: "Restaurant", en: "Coffee / tea", ar: "قهوة / شاي", tr: "qahwa / shāy" },
  { id: "r8", category: "Restaurant", en: "Can I pay by card?", ar: "ممكن أدفع بالبطاقة؟", tr: "mumkin adfaʿ bil-biṭāqa?" },

  // Taxi
  { id: "t1", category: "Taxi", en: "Take me to this address, please", ar: "وصلني لهذا العنوان من فضلك", tr: "waṣṣilnī li-hādha al-ʿunwān min faḍlak" },
  { id: "t2", category: "Taxi", en: "Stop here, please", ar: "وقف هنا من فضلك", tr: "waqqif hinā min faḍlak" },
  { id: "t3", category: "Taxi", en: "Turn right / left", ar: "يمين / يسار", tr: "yamīn / yasār" },
  { id: "t4", category: "Taxi", en: "Straight ahead", ar: "على طول", tr: "ʿala ṭūl" },
  { id: "t5", category: "Taxi", en: "How much?", ar: "بكم؟", tr: "bikam?" },
  { id: "t6", category: "Taxi", en: "Airport", ar: "المطار", tr: "al-maṭār" },
  { id: "t7", category: "Taxi", en: "Metro station", ar: "محطة المترو", tr: "maḥaṭṭat al-metro" },
  { id: "t8", category: "Taxi", en: "Slowly, please", ar: "شوي شوي من فضلك", tr: "shway shway min faḍlak" },

  // Shopping
  { id: "s1", category: "Shopping", en: "How much is this?", ar: "بكم هذا؟", tr: "bikam hādha?" },
  { id: "s2", category: "Shopping", en: "Too expensive", ar: "غالي واجد", tr: "ghālī wāyid" },
  { id: "s3", category: "Shopping", en: "Can you lower the price?", ar: "ممكن تنزل السعر؟", tr: "mumkin tnazzil as-siʿr?" },
  { id: "s4", category: "Shopping", en: "I'm just looking", ar: "بس أتفرج", tr: "bas atfarraj" },
  { id: "s5", category: "Shopping", en: "I'll take it", ar: "باخذه", tr: "bākhudhuh" },
  { id: "s6", category: "Shopping", en: "Do you have a smaller / bigger size?", ar: "عندك مقاس أصغر / أكبر؟", tr: "ʿindak maqās aṣghar / akbar?" },

  // Emergency
  { id: "e1", category: "Emergency", en: "Help!", ar: "ساعدني!", tr: "sāʿidnī!" },
  { id: "e2", category: "Emergency", en: "Call the police (999)", ar: "اتصل بالشرطة", tr: "ittaṣil bish-shurṭa" },
  { id: "e3", category: "Emergency", en: "I need a doctor", ar: "أحتاج طبيب", tr: "aḥtāj ṭabīb" },
  { id: "e4", category: "Emergency", en: "Where is the hospital?", ar: "وين المستشفى؟", tr: "wayn al-mustashfā?" },
  { id: "e5", category: "Emergency", en: "Where is the pharmacy?", ar: "وين الصيدلية؟", tr: "wayn aṣ-ṣaydaliyya?" },
  { id: "e6", category: "Emergency", en: "I'm lost", ar: "أنا ضايع", tr: "ana ḍāyiʿ" },
  { id: "e7", category: "Emergency", en: "Where is the toilet?", ar: "وين الحمام؟", tr: "wayn al-ḥammām?" },
]

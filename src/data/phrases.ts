// Gulf-friendly Arabic phrases. English is widely spoken in Dubai; these are for courtesy and backup.
// Category keys stay in English; PHRASE_CATEGORY_LABEL has the Portuguese names.
export interface Phrase {
  id: string
  category: PhraseCategory
  pt: string // meaning in Portuguese
  ar: string
  tr: string // transliteration
}

export const PHRASE_CATEGORIES = ["Basics", "Restaurant", "Taxi", "Shopping", "Emergency"] as const
export type PhraseCategory = (typeof PHRASE_CATEGORIES)[number]
export const PHRASE_CATEGORY_LABEL: Record<PhraseCategory, string> = {
  Basics: "Básico",
  Restaurant: "Restaurante",
  Taxi: "Táxi",
  Shopping: "Compras",
  Emergency: "Emergência",
}

export const PHRASES: Phrase[] = [
  // Basics
  { id: "b1", category: "Basics", pt: "Olá (a paz esteja com você)", ar: "السلام عليكم", tr: "as-salāmu ʿalaykum" },
  { id: "b2", category: "Basics", pt: "Resposta ao olá", ar: "وعليكم السلام", tr: "wa ʿalaykum as-salām" },
  { id: "b3", category: "Basics", pt: "Bom dia", ar: "صباح الخير", tr: "ṣabāḥ al-khayr" },
  { id: "b4", category: "Basics", pt: "Boa tarde / boa noite", ar: "مساء الخير", tr: "masāʾ al-khayr" },
  { id: "b5", category: "Basics", pt: "Obrigado(a)", ar: "شكراً", tr: "shukran" },
  { id: "b6", category: "Basics", pt: "Muito obrigado(a)", ar: "شكراً جزيلاً", tr: "shukran jazīlan" },
  { id: "b7", category: "Basics", pt: "De nada", ar: "عفواً", tr: "ʿafwan" },
  { id: "b8", category: "Basics", pt: "Por favor", ar: "من فضلك", tr: "min faḍlak" },
  { id: "b9", category: "Basics", pt: "Sim / Não", ar: "نعم / لا", tr: "naʿam / lā" },
  { id: "b10", category: "Basics", pt: "Com licença / desculpe", ar: "لو سمحت", tr: "law samaḥt" },
  { id: "b11", category: "Basics", pt: "Você fala inglês?", ar: "هل تتكلم الإنجليزية؟", tr: "hal tatakallam al-ingilīziyya?" },
  { id: "b12", category: "Basics", pt: "Não entendo", ar: "ما أفهم", tr: "mā afham" },
  { id: "b13", category: "Basics", pt: "Tchau", ar: "مع السلامة", tr: "maʿa as-salāma" },
  { id: "b14", category: "Basics", pt: "Se Deus quiser", ar: "إن شاء الله", tr: "in shāʾ allāh" },

  // Restaurant
  { id: "r1", category: "Restaurant", pt: "Mesa para dois, por favor", ar: "طاولة لشخصين من فضلك", tr: "ṭāwila li-shakhṣayn min faḍlak" },
  { id: "r2", category: "Restaurant", pt: "O cardápio, por favor", ar: "القائمة من فضلك", tr: "al-qāʾima min faḍlak" },
  { id: "r3", category: "Restaurant", pt: "Água, por favor", ar: "ماء من فضلك", tr: "māʾ min faḍlak" },
  { id: "r4", category: "Restaurant", pt: "A conta, por favor", ar: "الحساب من فضلك", tr: "al-ḥisāb min faḍlak" },
  { id: "r5", category: "Restaurant", pt: "Delicioso!", ar: "لذيذ", tr: "ladhīdh" },
  { id: "r6", category: "Restaurant", pt: "Sem pimenta, por favor", ar: "بدون حار من فضلك", tr: "bidūn ḥārr min faḍlak" },
  { id: "r7", category: "Restaurant", pt: "Café / chá", ar: "قهوة / شاي", tr: "qahwa / shāy" },
  { id: "r8", category: "Restaurant", pt: "Posso pagar com cartão?", ar: "ممكن أدفع بالبطاقة؟", tr: "mumkin adfaʿ bil-biṭāqa?" },

  // Taxi
  { id: "t1", category: "Taxi", pt: "Me leve a este endereço, por favor", ar: "وصلني لهذا العنوان من فضلك", tr: "waṣṣilnī li-hādha al-ʿunwān min faḍlak" },
  { id: "t2", category: "Taxi", pt: "Pare aqui, por favor", ar: "وقف هنا من فضلك", tr: "waqqif hinā min faḍlak" },
  { id: "t3", category: "Taxi", pt: "Direita / esquerda", ar: "يمين / يسار", tr: "yamīn / yasār" },
  { id: "t4", category: "Taxi", pt: "Sempre em frente", ar: "على طول", tr: "ʿala ṭūl" },
  { id: "t5", category: "Taxi", pt: "Quanto custa?", ar: "بكم؟", tr: "bikam?" },
  { id: "t6", category: "Taxi", pt: "Aeroporto", ar: "المطار", tr: "al-maṭār" },
  { id: "t7", category: "Taxi", pt: "Estação de metrô", ar: "محطة المترو", tr: "maḥaṭṭat al-metro" },
  { id: "t8", category: "Taxi", pt: "Devagar, por favor", ar: "شوي شوي من فضلك", tr: "shway shway min faḍlak" },

  // Shopping
  { id: "s1", category: "Shopping", pt: "Quanto custa isto?", ar: "بكم هذا؟", tr: "bikam hādha?" },
  { id: "s2", category: "Shopping", pt: "Muito caro", ar: "غالي واجد", tr: "ghālī wāyid" },
  { id: "s3", category: "Shopping", pt: "Pode baixar o preço?", ar: "ممكن تنزل السعر؟", tr: "mumkin tnazzil as-siʿr?" },
  { id: "s4", category: "Shopping", pt: "Só estou olhando", ar: "بس أتفرج", tr: "bas atfarraj" },
  { id: "s5", category: "Shopping", pt: "Vou levar", ar: "باخذه", tr: "bākhudhuh" },
  { id: "s6", category: "Shopping", pt: "Tem um tamanho menor / maior?", ar: "عندك مقاس أصغر / أكبر؟", tr: "ʿindak maqās aṣghar / akbar?" },

  // Emergency
  { id: "e1", category: "Emergency", pt: "Socorro!", ar: "ساعدني!", tr: "sāʿidnī!" },
  { id: "e2", category: "Emergency", pt: "Chame a polícia (999)", ar: "اتصل بالشرطة", tr: "ittaṣil bish-shurṭa" },
  { id: "e3", category: "Emergency", pt: "Preciso de um médico", ar: "أحتاج طبيب", tr: "aḥtāj ṭabīb" },
  { id: "e4", category: "Emergency", pt: "Onde fica o hospital?", ar: "وين المستشفى؟", tr: "wayn al-mustashfā?" },
  { id: "e5", category: "Emergency", pt: "Onde fica a farmácia?", ar: "وين الصيدلية؟", tr: "wayn aṣ-ṣaydaliyya?" },
  { id: "e6", category: "Emergency", pt: "Estou perdido(a)", ar: "أنا ضايع", tr: "ana ḍāyiʿ" },
  { id: "e7", category: "Emergency", pt: "Onde fica o banheiro?", ar: "وين الحمام؟", tr: "wayn al-ḥammām?" },
]

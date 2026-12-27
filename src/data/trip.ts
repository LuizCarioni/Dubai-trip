// Trip data. Curated from /mnt/project-files/dubai/trip.json (Nov 21, 2026)
// plus changes Luiz confirmed later (Nov 22 day swap, Burj booking, Bab Al Shams Feb 2-3,
// safari on the Bab Al Shams check-in day, Dubai Frame tickets for Feb 3, rental car Feb 1-4, to be booked Jan 4,
// food plan of Dec 26 with backups per meal). All times are Dubai time (UTC+4).
import type { Booking, ChecklistItem, Day, Expense, WishlistItem } from "@/lib/types"

export const TRIP = {
  start: "2027-01-29",
  end: "2027-02-05",
  departure: "2027-01-28T05:25:00-03:00", // FLN
  timezone: "Asia/Dubai",
  hotel: "Grand Heights Hotel Apartments, Barsha Heights, Dubai",
}

export const BOOKINGS: Booking[] = [
  {
    id: "FL-OUT",
    type: "flight",
    name: "FLN → GRU → DOH → DXB",
    provider: "Qatar Airways (+ LATAM)",
    ref: "7JKZJP",
    start: "2027-01-28T05:25-03:00",
    end: "2027-01-29T11:40+04:00",
    cost: { amount: 9375.3, currency: "BRL", note: "ida e volta, 2 adultos (R$ 4.687,65 por pessoa)" },
    paid: "paid",
    details: [
      "LATAM FLN 05:25 → GRU 06:55 (28 jan, horário de Brasília)",
      "Qatar GRU 11:00 → DOH 06:30 (29 jan, horário de Doha)",
      "Qatar DOH 09:20 → DXB 11:40 (29 jan, horário de Dubai)",
    ],
  },
  {
    id: "FL-RET",
    type: "flight",
    name: "DXB → DOH → GRU → FLN",
    provider: "Qatar Airways (+ LATAM)",
    ref: "7JKZJP",
    start: "2027-02-05T22:50+04:00",
    end: "2027-02-06T14:55-03:00",
    paid: "paid",
    details: [
      "Qatar DXB 22:50 → DOH 23:05 (5 fev)",
      "Qatar DOH 01:35 → GRU 10:40 (6 fev)",
      "LATAM GRU 13:40 → FLN 14:55 (6 fev)",
      "Sair do hotel até ~18:15",
    ],
  },
  {
    id: "ST-GH",
    type: "stay",
    name: "Grand Heights Hotel Apartments",
    provider: "Hoteis.com",
    ref: "72081595349179",
    start: "2027-01-29T14:00",
    end: "2027-02-05T12:00",
    cost: { amount: 3691.72, currency: "BRL", note: "R$ 3.583,83 pagos + R$ 107,89 (≈ AED 67) no hotel" },
    paid: "paid",
    payNote: "Pagar R$ 107,89 (≈ AED 67) de taxa local no hotel",
    cancelNote: "O recibo não mostra as regras; conferir na Hoteis.com",
    address: "Grand Heights Hotel Apartments, Barsha Heights, Dubai",
    details: [
      "Classic Studio, 7 noites, café da manhã incluso",
      "O recibo não menciona quarto para não fumantes: confirmar",
      "Cozinha: fogão, forno, geladeira, utensílios",
      "12 min a pé do metrô Dubai Internet City",
    ],
  },
  {
    id: "ST-BAS",
    type: "stay",
    name: "Bab Al Shams Desert Resort",
    provider: "Hoteis.com",
    ref: "72081424609946",
    start: "2027-02-02T15:00",
    end: "2027-02-03T12:00",
    cost: { amount: 3737.22, currency: "BRL", note: "R$ 3.704,87 pagos + R$ 32,35 (≈ AED 20) no hotel" },
    paid: "paid",
    payNote: "Pagar ≈ AED 20 de taxa local no hotel",
    cancelDeadline: "2027-01-31T18:00",
    cancelNote: "Grátis até 31 jan 18:00; depois multa de 100%",
    address: "Bab Al Shams Desert Resort, Dubai",
    details: ["Luxo King, vista para o deserto, 1 noite", "Café da manhã incluso"],
  },
  {
    id: "A-BURJ",
    type: "activity",
    name: "Burj Khalifa At the Top, andares 124/125",
    provider: "At the Top (Emaar)",
    ref: "9514787",
    start: "2027-01-30T14:00",
    cost: { amount: 378, currency: "AED" },
    paid: "paid",
    cancelDeadline: "2027-01-29T14:00",
    cancelNote: "Só com ≥24h de antecedência, por e-mail para tickets@atthetop.ae",
    contact: "tickets@atthetop.ae",
    address: "Burj Khalifa At the Top, Dubai Mall",
    details: [
      "2 adultos, SILVER, válido só nesta data e horário",
      "Proibido levar comida ou bebida; bolsas grandes no guarda-volumes",
      "Neblina não dá reembolso; trocar para 4 fev exige pedido ≥24h antes",
    ],
  },
  {
    id: "A-HADHEERAH",
    type: "dinner",
    name: "Al Hadheerah: jantar no deserto + show",
    provider: "Bab Al Shams (reserva direta)",
    ref: "6PNNGUECX8XY",
    start: "2027-02-02T19:00",
    cost: { amount: 898, currency: "AED", note: "AED 449 por pessoa" },
    paid: "pay_on_site",
    payNote: "Pagar tudo na chegada ao resort",
    address: "Al Hadheerah, Bab Al Shams Desert Resort, Dubai",
    details: [
      "2 adultos",
      "Reserva do GetYourGuide (GYGLMRLAN3MZ) cancelada: não haverá cobrança em 30 jan",
      "Traje esporte fino; ao ar livre, leve um casaco leve",
    ],
  },
  {
    id: "A-FRAME",
    type: "activity",
    name: "Dubai Frame",
    provider: "dubaiframe.ae (reservado pela Marieli em 13 dez)",
    ref: "1MX9K1B5",
    start: "2027-02-03T17:00",
    cost: { amount: 105, currency: "AED", note: "Total para 2" },
    paid: "paid",
    cancelNote: "Não reembolsável, não troca de data",
    address: "Dubai Frame, Zabeel Park Gate 4, Dubai",
    details: [
      "2 adultos, em nome de Marieli Casales",
      "Vale só em 3 fev, qualquer horário das 08:00 às 21:00 (plano: ~17:00 para o pôr do sol)",
      "Entrada pelo Zabeel Park Gate 4; mostrar os QR codes do PDF/e-mail da Marieli",
    ],
  },
  {
    id: "T-CAR",
    type: "other",
    name: "Carro alugado: BMW 330 (ainda não reservado)",
    provider: "Octane",
    start: "2027-02-01T09:00",
    end: "2027-02-04T09:00",
    cost: { amount: 1358.7, currency: "AED", note: "Cotação de 15 dez com IVA, Octane Shield e opção sem depósito" },
    paid: "pay_later",
    payNote: "Luiz vai reservar em 4 jan; o preço pode mudar até lá",
    address: "Octane Rent a Car, Al Quoz, Dubai",
    details: [
      "Retirar e devolver no escritório de Al Quoz",
      "Levar passaporte, CNH e PID",
      "Shield: franquia zero, cobre pneus, rodas e vidros (vidro exige boletim da polícia)",
      "250 km por dia (750 no total); km extra AED 13 + IVA",
      "Devolver com o mesmo nível de combustível (Super 98)",
      "Salik AED 7,50 por passagem; multas + 10% (mínimo AED 50)",
    ],
  },
]

export const DAYS: Day[] = [
  {
    date: "2027-01-29",
    title: "Chegada, dia leve e perto",
    items: [
      { id: "d1-land", time: "11:40", title: "Pouso em DXB", place: "Dubai International Airport Terminal 1", bookingId: "FL-OUT", kind: "flight", notes: "Chip turístico grátis no desembarque. Táxi até o hotel." },
      { id: "d1-checkin", time: "14:00", title: "Check-in no Grand Heights", place: TRIP.hotel, bookingId: "ST-GH", kind: "stay" },
      { id: "d1-carrefour", time: "14:30", title: "Mercado no Carrefour", place: "Carrefour Mall of the Emirates", kind: "activity", notes: "Comprar para: almoços de 30 e 31 jan, jantar de 1 fev e almoço de 5 fev" },
      { id: "d1-marina", time: "17:30", title: "Orla da Dubai Marina no pôr do sol", place: "Dubai Marina Walk", kind: "activity" },
      { id: "d1-dinner", time: "19:30", title: "Jantar perto da Marina", kind: "meal", notes: "Bait Maryam ou Allo Beirut: decidir na hora", restaurants: ["R-BAITMARYAM", "R-ALLOBEIRUT", "R-MAISAN15", "R-KINOYA", "R-MYTHOS"], firstChoices: 2 },
    ],
  },
  {
    date: "2027-01-30",
    title: "Downtown + Burj Khalifa",
    notes: "Sábado: muita gente. Se tiver neblina, trocar com 4 fev (avisar o At the Top com ≥24h).",
    items: [
      { id: "d2-kite", time: "09:30", title: "Kite Beach", place: "Kite Beach Dubai", kind: "activity" },
      { id: "d2-lunch", time: "12:30", title: "Almoço levado de casa", kind: "meal", mappable: false, restaurants: ["R-SALT"], firstChoices: 0 },
      { id: "d2-burj", time: "14:00", title: "Burj Khalifa At the Top", place: "Burj Khalifa At the Top, Dubai Mall", bookingId: "A-BURJ", kind: "activity" },
      { id: "d2-mall", time: "15:30", title: "Dubai Mall + Aquário", place: "Dubai Aquarium and Underwater Zoo", kind: "activity" },
      { id: "d2-fountain", time: "18:00", title: "Dubai Fountain no pôr do sol", place: "The Dubai Fountain", kind: "activity", notes: "Shows a cada 30 min a partir das 18:00" },
      { id: "d2-dinner", time: "18:30", title: "Jantar no Time Out Market", place: "Time Out Market Dubai, Souk Al Bahar", kind: "meal", notes: "Sem reserva. Subir logo depois do primeiro show da fonte, porque sábado enche.", restaurants: ["R-TIMEOUT", "R-MALLFOOD", "R-BERENJAK", "R-CZN"] },
    ],
  },
  {
    date: "2027-01-31",
    title: "Outlet + Palm",
    items: [
      { id: "d3-outlet", time: "10:00", title: "Dubai Outlet Mall", place: "Dubai Outlet Mall", kind: "activity" },
      { id: "d3-lunch", time: "14:00", title: "Almoço tarde em casa", kind: "meal", mappable: false },
      { id: "d3-view", time: "16:30", title: "The View at The Palm", place: "The View at The Palm", kind: "activity", notes: "Ainda não reservado" },
      { id: "d3-boardwalk", time: "18:00", title: "Calçadão da Palm West Beach", place: "Palm West Beach", kind: "activity" },
      { id: "d3-dinner", time: "19:30", title: "Jantar no Al Beiruti", place: "Al Beiruti, Palm Jumeirah Mall", kind: "meal", restaurants: ["R-ALBEIRUTI", "R-WAGAMAMA", "R-KONJIKI", "R-MYTHOS"] },
    ],
  },
  {
    date: "2027-02-01",
    title: "Abu Dhabi: Mesquita + Louvre",
    notes: "Luiz dirige (precisa de CNH + PID). Primeiro a Mesquita, depois o Louvre.",
    items: [
      { id: "d4-car", time: "09:00", title: "Retirar o carro alugado (Octane)", place: "Octane Rent a Car, Al Quoz, Dubai", bookingId: "T-CAR", kind: "move", notes: "Táxi do hotel ~AED 25. Levar passaporte, CNH e PID." },
      { id: "d4-mosque", time: "11:00", title: "Mesquita Sheikh Zayed", place: "Sheikh Zayed Grand Mosque, Abu Dhabi", kind: "activity", notes: "AED 10 por turista; reservar online (abre 30 dias antes). Roupa: manga longa, calça/saia longa, mulheres cobrem o cabelo." },
      { id: "d4-lunch", time: "13:00", title: "Almoço no Al Qana", place: "Al Qana, Abu Dhabi", kind: "meal", notes: "Começar pelo ťazal; se não agradar, escolher outro no próprio Al Qana.", restaurants: ["R-TAZAL", "R-ALQANA"] },
      { id: "d4-louvre", time: "14:30", title: "Louvre Abu Dhabi", place: "Louvre Abu Dhabi", kind: "activity", notes: "AED 70 por pessoa, aberto até 18:30" },
      { id: "d4-dinner", time: "20:00", title: "Jantar em casa", place: TRIP.hotel, kind: "meal", notes: "Se preferirem comer na estrada, há duas opções.", restaurants: ["R-LASTEXIT", "R-MEYLAS"], firstChoices: 0 },
    ],
  },
  {
    date: "2027-02-02",
    title: "Noite no deserto",
    items: [
      { id: "d5-lunch", time: "13:00", title: "Petiscos no Zala (Bab Al Shams)", place: "Bab Al Shams Desert Resort, Dubai", kind: "meal", notes: "Almoço das 12:30 às 15:30. Dá para chegar antes do check-in e usar a estrutura do resort.", restaurants: ["R-ZALA", "R-LASTEXITQUDRA", "R-LOBBY"] },
      { id: "d5-checkin", time: "15:00", title: "Check-in no Bab Al Shams", place: "Bab Al Shams Desert Resort, Dubai", bookingId: "ST-BAS", kind: "stay" },
      { id: "d5-safari", time: "16:00", title: "Passeio privado no deserto", place: "Bab Al Shams Desert Resort, Dubai", kind: "activity", notes: "Atividade do hotel, AED 1.100 para 2, 60 min. Ainda não reservado." },
      { id: "d5-dinner", time: "19:00", title: "Jantar + show no Al Hadheerah", place: "Al Hadheerah, Bab Al Shams Desert Resort", bookingId: "A-HADHEERAH", kind: "meal", restaurants: ["A-HADHEERAH"] },
    ],
  },
  {
    date: "2027-02-03",
    title: "Dubai Frame no pôr do sol + Global Village",
    items: [
      { id: "d6-checkout", time: "12:00", title: "Check-out do Bab Al Shams", bookingId: "ST-BAS", kind: "stay", mappable: false },
      { id: "d6-lunch", time: "13:15", title: "Almoço no S.E.A Bistrot", place: "S.E.A Bistrot, Jumeirah 3, Dubai", kind: "meal", notes: "Ir de carro direto do resort.", restaurants: ["R-SEABISTROT", "R-21GRAMS"] },
      { id: "d6-rest", time: "15:00", title: "Tempo livre: descansar ou piscina do hotel", kind: "free", mappable: false, notes: "Sair de carro para o Dubai Frame às 16:30." },
      { id: "d6-frame", time: "17:00", title: "Dubai Frame no pôr do sol", place: "Dubai Frame, Zabeel Park Gate 4", bookingId: "A-FRAME", kind: "activity", notes: "Ingressos comprados (vale o dia todo, 08:00-21:00). Pôr do sol ~18:05; entrar pelo Gate 4. Ir com o carro alugado." },
      { id: "d6-gv", time: "19:15", title: "Global Village + jantar nas barracas", place: "Global Village Dubai", kind: "activity", notes: "Ir com o carro alugado. Aberto até meia-noite de seg a qui. Sair ~22:15.", restaurants: ["R-GVSTALLS"] },
    ],
  },
  {
    date: "2027-02-04",
    title: "Dubai antiga",
    notes: "Dia reserva para o Burj se tiver neblina (troca com 30 jan).",
    items: [
      { id: "d7-car", time: "09:00", title: "Devolver o carro alugado (Octane)", place: "Octane Rent a Car, Al Quoz, Dubai", bookingId: "T-CAR", kind: "move", notes: "Abastecer antes. Depois, táxi até Al Fahidi ~AED 35-45." },
      { id: "d7-fahidi", time: "10:15", title: "Bairro histórico Al Fahidi", place: "Al Fahidi Historical Neighbourhood", kind: "activity" },
      { id: "d7-lunch", time: "12:30", title: "Almoço no Al Ustad Special Kebab", place: "Al Ustad Special Kebab, Bur Dubai", kind: "meal", restaurants: ["R-ALUSTAD", "R-ARABIANTEA"] },
      { id: "d7-seef", time: "14:00", title: "Al Seef", place: "Al Seef Dubai", kind: "activity" },
      { id: "d7-abra", time: "16:00", title: "Abra pelo Creek + souks", place: "Dubai Old Souk Abra Station", kind: "activity", notes: "AED 2 por pessoa, em dinheiro" },
      { id: "d7-dinner", time: "19:00", title: "Jantar no Window", place: "Window, Alserkal Avenue, Al Quoz", kind: "meal", notes: "Sem reserva e só 32 lugares: se estiver cheio, usar uma das outras opções.", restaurants: ["R-WINDOW", "R-KONJIKI", "R-KINOYA", "R-HAWKERBOI"] },
    ],
  },
  {
    date: "2027-02-05",
    title: "Partida",
    items: [
      { id: "d8-checkout", time: "12:00", title: "Check-out do Grand Heights", bookingId: "ST-GH", kind: "stay", mappable: false, notes: "Almoçar no apartamento antes de sair. Pedir para guardar as malas até a noite." },
      { id: "d8-madinat", time: "14:00", title: "Souk Madinat Jumeirah", place: "Souk Madinat Jumeirah", kind: "activity" },
      { id: "d8-dinner", time: "16:30", title: "Jantar cedo (decidir no dia)", kind: "meal", notes: "Voltar ao hotel até ~18:00 para pegar as malas.", restaurants: ["R-SALT", "R-BUQTAIR", "R-ALMAKAN"] },
      { id: "d8-leave", time: "18:15", title: "Sair para o aeroporto", place: "Dubai International Airport Terminal 1", kind: "move" },
      { id: "d8-flight", time: "22:50", title: "Voo DXB → DOH", bookingId: "FL-RET", kind: "flight", mappable: false },
    ],
  },
]

export const WISHLIST: WishlistItem[] = [
  // Attractions
  { id: "A-BURJ", kind: "attraction", name: "Burj Khalifa andares 124/125", place: "Burj Khalifa At the Top, Dubai Mall", area: "Downtown", price: "AED 189 por pessoa", bestDay: "2027-01-30", status: "booked" },
  { id: "A-FRAME", kind: "attraction", name: "Dubai Frame", area: "Zabeel Park", price: "AED 105 para 2 (pago)", bestDay: "2027-02-03", status: "booked", hours: "Todo dia 08:00-21:00", notes: "No pôr do sol (~18:05)" },
  { id: "A-MOSQUE", kind: "attraction", name: "Mesquita Sheikh Zayed", place: "Sheikh Zayed Grand Mosque, Abu Dhabi", area: "Abu Dhabi", price: "AED 10 por turista", bestDay: "2027-02-01", status: "want", notes: "Código de vestimenta" },
  { id: "A-LOUVRE", kind: "attraction", name: "Louvre Abu Dhabi", area: "Abu Dhabi, Saadiyat", price: "AED 70 por pessoa", bestDay: "2027-02-01", status: "want", hours: "Seg-qui 10:00-18:30" },
  { id: "A-SAFARI", kind: "attraction", name: "Passeio privado no deserto (Bab Al Shams)", area: "Deserto", place: "Bab Al Shams Desert Resort, Dubai", price: "AED 1.100 para 2", bestDay: "2027-02-02", status: "want", notes: "60 min, horários 08:00-17:00" },
  { id: "A-HADHEERAH", kind: "attraction", name: "Al Hadheerah (jantar + show)", area: "Bab Al Shams", price: "AED 898 para 2 (pagar na chegada)", bestDay: "2027-02-02", status: "booked", instagram: "al_hadheerah", place: "Al Hadheerah, Bab Al Shams Desert Resort" },
  { id: "A-VIEW", kind: "attraction", name: "The View at The Palm", area: "Palm Jumeirah", price: "AED 100 por pessoa", bestDay: "2027-01-31", status: "want" },
  { id: "A-GV", kind: "attraction", name: "Global Village", area: "Dubailand", price: "AED 25-30 por pessoa", bestDay: "2027-02-03", status: "want", hours: "Seg-qui a partir das 16:00" },
  { id: "A-AQUARIUM", kind: "attraction", name: "Dubai Aquarium & Underwater Zoo", area: "Dubai Mall", bestDay: "2027-01-30", status: "want" },
  { id: "A-ABRA", kind: "attraction", name: "Abra pelo Dubai Creek", area: "Dubai antiga", place: "Dubai Old Souk Abra Station", price: "AED 2 por pessoa", bestDay: "2027-02-04", status: "want" },
  { id: "A-MOTF", kind: "attraction", name: "Museum of the Future", area: "Sheikh Zayed Rd", price: "AED 149 por pessoa", bestDay: "2027-01-30", status: "want", notes: "Fechado para reforma; só se reabrir antes da viagem" },
  { id: "A-QASR", kind: "attraction", name: "Qasr Al Watan", area: "Abu Dhabi", price: "AED 65 por pessoa", status: "skipped" },
  // Restaurants: first choice of each meal, then the backups (plan of Dec 26), then ideas outside the plan
  { id: "R-BAITMARYAM", kind: "restaurant", name: "Bait Maryam", area: "JLT", cuisine: "Comida caseira levantina", price: "AED 200-250 para 2", bestDay: "2027-01-29", status: "want", hours: "Todo dia 10:00-22:30", instagram: "uae.baitmaryam" },
  { id: "R-ALLOBEIRUT", kind: "restaurant", name: "Allo Beirut", area: "JBR", cuisine: "Comida de rua libanesa", price: "a partir de AED 120 para 2", bestDay: "2027-01-29", status: "want", hours: "Sex 08:00-02:30", notes: "Não achamos um Instagram oficial de Dubai; veja as fotos no mapa" },
  { id: "R-MAISAN15", kind: "restaurant", name: "Maisan15", area: "Al Barsha South", cuisine: "Café e restaurante", price: "AED 160-220 para 2", bestDay: "2027-01-29", status: "want", hours: "08:00-23:00", instagram: "maisan15" },
  { id: "R-MYTHOS", kind: "restaurant", name: "Mythos", area: "JLT", cuisine: "Grega", price: "AED 250-300 para 2", bestDay: "2027-01-31", status: "want", hours: "Todo dia 12:00-23:30", instagram: "mythosdubai" },
  { id: "R-TIMEOUT", kind: "restaurant", name: "Time Out Market Dubai", area: "Souk Al Bahar, 3º andar", cuisine: "17 restaurantes", price: "AED 120-200 para 2", bestDay: "2027-01-30", status: "want", hours: "Sáb 10:00-01:00", instagram: "timeoutmarketdubai", place: "Time Out Market Dubai, Souk Al Bahar", notes: "Sem reserva" },
  { id: "R-MALLFOOD", kind: "restaurant", name: "Praça de alimentação do Dubai Mall", area: "Dubai Mall", cuisine: "Variado", price: "AED 80-150 para 2", bestDay: "2027-01-30", status: "want", place: "Dubai Mall Food Court" },
  { id: "R-BERENJAK", kind: "restaurant", name: "Berenjak", area: "Dar Wasl, Al Wasl", cuisine: "Iraniana", price: "AED 350-500 para 2", bestDay: "2027-01-30", status: "want", hours: "Sáb 12:00-00:30", instagram: "berenjak.uae" },
  { id: "R-CZN", kind: "restaurant", name: "CZN Burak", area: "Downtown", cuisine: "Turca", price: "AED 400 para 2", bestDay: "2027-01-30", status: "want", notes: "O chef famoso deixou o negócio em 2025. Não achamos um Instagram confiável; veja as fotos no mapa" },
  { id: "R-ALBEIRUTI", kind: "restaurant", name: "Al Beiruti", area: "Palm Jumeirah Mall", cuisine: "Libanesa", price: "AED 230-300 para 2", bestDay: "2027-01-31", status: "want", hours: "Dom 10:00-22:00", instagram: "albeirutiofficial", notes: "Telefone +971 4 589 2999" },
  { id: "R-WAGAMAMA", kind: "restaurant", name: "Wagamama", area: "Golden Mile Galleria, Palm", cuisine: "Asiática casual", price: "AED 100-170 para 2", bestDay: "2027-01-31", status: "want", instagram: "wagamamauae" },
  { id: "R-KONJIKI", kind: "restaurant", name: "Konjiki Hototogisu", area: "Palm Jumeirah Mall e Mall of the Emirates", cuisine: "Ramen japonês", price: "AED 160-400 para 2", bestDay: "2027-01-31", status: "want", instagram: "konjiki.uae", place: "Konjiki Hototogisu Dubai" },
  { id: "R-TAZAL", kind: "restaurant", name: "ťazal", area: "Al Qana, Abu Dhabi", cuisine: "Mediterrânea criativa", price: "AED 160 para 2", bestDay: "2027-02-01", status: "want", hours: "Seg 08:00-23:30", instagram: "tazaluae" },
  { id: "R-ALQANA", kind: "restaurant", name: "Outros restaurantes do Al Qana", area: "Al Qana, Abu Dhabi", cuisine: "Variado", bestDay: "2027-02-01", status: "want", instagram: "alqana_ae", place: "Al Qana, Abu Dhabi", notes: "Thai Gate (tailandês), Sushi Art e ZaZa Slice (pizza)" },
  { id: "R-LASTEXIT", kind: "restaurant", name: "Last Exit (sentido Dubai)", area: "Sheikh Zayed Rd E11", cuisine: "Food trucks", bestDay: "2027-02-01", status: "want", place: "Last Exit E11 Dubai Bound" },
  { id: "R-MEYLAS", kind: "restaurant", name: "Meylas", area: "Al Raha Beach, Abu Dhabi", cuisine: "Emiradense", price: "AED 100-200 para 2", bestDay: "2027-02-01", status: "want", hours: "Seg 08:30-23:00", instagram: "meylas" },
  { id: "R-ZALA", kind: "restaurant", name: "Zala", area: "Bab Al Shams", cuisine: "Mediterrânea", price: "AED 150-300 para 2", bestDay: "2027-02-02", status: "want", hours: "Almoço 12:30-15:30", instagram: "babalshamshotel", place: "Bab Al Shams Desert Resort, Dubai", notes: "Só petiscos. No Instagram do resort, abrir o destaque ZALA" },
  { id: "R-LASTEXITQUDRA", kind: "restaurant", name: "Last Exit Al Qudra", area: "Al Qudra Rd, a caminho do deserto", cuisine: "Food trucks", bestDay: "2027-02-02", status: "want", place: "Last Exit Al Qudra, Dubai" },
  { id: "R-LOBBY", kind: "restaurant", name: "Lobby Lounge", area: "Bab Al Shams", cuisine: "Sanduíches", price: "AED 100-165 por sanduíche", bestDay: "2027-02-02", status: "want", instagram: "babalshamshotel", place: "Bab Al Shams Desert Resort, Dubai", notes: "No Instagram do resort, abrir o destaque LOBBY LOUNGE" },
  { id: "R-SEABISTROT", kind: "restaurant", name: "S.E.A Bistrot", area: "Jumeirah 3", cuisine: "Asiática", price: "AED 180-250 para 2", bestDay: "2027-02-03", status: "want", hours: "Ter-dom 12:00-22:30", instagram: "seabistrot", notes: "Telefone +971 4 834 6786" },
  { id: "R-21GRAMS", kind: "restaurant", name: "21 Grams", area: "Meyan Mall, Umm Suqeim 2", cuisine: "Bistrô balcânico", price: "AED 150-250 para 2", bestDay: "2027-02-03", status: "want", hours: "Seg-sex 08:00-16:00", instagram: "21grams.dubai", notes: "Telefone +971 50 841 5021" },
  { id: "R-GVSTALLS", kind: "restaurant", name: "Barracas de comida do Global Village", area: "Global Village", cuisine: "Comida de rua", price: "AED 160-240 para 2", bestDay: "2027-02-03", status: "want", instagram: "globalvillageuae", place: "Global Village Dubai", notes: "Mais a entrada, AED 50 para 2" },
  { id: "R-ALUSTAD", kind: "restaurant", name: "Al Ustad Special Kebab", area: "Bur Dubai", cuisine: "Kebab iraniano", price: "AED 80-130 para 2", bestDay: "2027-02-04", status: "want", hours: "11:00-01:00", instagram: "ostadi_1978", place: "Al Ustad Special Kebab, Bur Dubai", notes: "Sem reserva" },
  { id: "R-ARABIANTEA", kind: "restaurant", name: "Arabian Tea House", area: "Al Fahidi", cuisine: "Emiradense", price: "AED 180-280 para 2", bestDay: "2027-02-04", status: "want", instagram: "arabianteahouse" },
  { id: "R-WINDOW", kind: "restaurant", name: "Window", area: "Alserkal Avenue, Al Quoz", cuisine: "Comfort food no fogo", price: "AED 450-650 para 2", bestDay: "2027-02-04", status: "want", hours: "Todo dia 12:00-00:00", instagram: "window.dxb", notes: "Sem reserva, 32 lugares" },
  { id: "R-KINOYA", kind: "restaurant", name: "Kinoya", area: "Onyx Tower 2, The Greens", cuisine: "Ramen japonês", price: "AED 220-300 para 2", bestDay: "2027-02-04", status: "want", hours: "Ter-qui 12:00-23:30, sem ramen 16:45-18:00; fecha seg", instagram: "kinoya.ae", notes: "Telefone +971 4 220 2920" },
  { id: "R-HAWKERBOI", kind: "restaurant", name: "Hawkerboi", area: "JLT", cuisine: "Sudeste asiático", price: "AED 280-350 para 2", bestDay: "2027-02-04", status: "want", hours: "Seg-qui 12:00-16:00 e 18:00-00:00", instagram: "hawker.boi" },
  { id: "R-SALT", kind: "restaurant", name: "SALT", area: "Kite Beach", cuisine: "Hambúrguer na praia", price: "AED 100-180 para 2", bestDay: "2027-02-05", status: "want", hours: "24 horas", instagram: "findsalt", notes: "Também serve para o almoço de 30 jan" },
  { id: "R-BUQTAIR", kind: "restaurant", name: "Bu Qtair", area: "Umm Suqeim, porto dos pescadores", cuisine: "Peixe frito", price: "AED 120-200 para 2", bestDay: "2027-02-05", status: "want", hours: "Sex a partir das 13:30", instagram: "buqtair", place: "Bu Qtair, Umm Suqeim, Dubai", notes: "Só dinheiro, sem reserva. O Instagram é feito por fãs" },
  { id: "R-ALMAKAN", kind: "restaurant", name: "Al Makan", area: "Souk Madinat Jumeirah", cuisine: "Libanesa", price: "AED 270-350 para 2", bestDay: "2027-02-05", status: "want", hours: "09:00-02:00", instagram: "almakanrestaurant" },
  { id: "R-MIDDLECHILD", kind: "restaurant", name: "Middle Child", area: "Alserkal Avenue, Al Quoz", cuisine: "Bistrô de comfort food", price: "AED 315 para 2", status: "want", hours: "Ter-dom 12:30-22:30", instagram: "middlechildmiddlechild", notes: "Fora do plano. Não aceita reserva" },
  { id: "R-GUILD", kind: "restaurant", name: "The Guild", area: "DIFC", cuisine: "Carnes e frutos do mar", price: "AED 700-900 para 2", status: "want", instagram: "theguilddubai", notes: "Fora do plano. Telefone +971 4 321 9142" },
  { id: "R-BIRCH", kind: "restaurant", name: "Birch", area: "Ritz-Carlton DIFC", cuisine: "Menu degustação", price: "a partir de AED 1.180 para 2", status: "want", instagram: "birch_dubai", notes: "Fora do plano. Reservar com 1-3 semanas" },
  { id: "R-11WOOD", kind: "restaurant", name: "11 Woodfire", area: "Jumeirah 1", cuisine: "Grelhados na lenha", price: "AED 700-1.300 para 2", status: "want", hours: "Todo dia 12:00-00:00", instagram: "11woodfire", notes: "Fora do plano" },
  { id: "R-LENA", kind: "restaurant", name: "Leña Dubai", area: "St. Regis Gardens, Palm", cuisine: "Grelhados espanhóis", price: "AED 800-1.400 para 2", status: "want", instagram: "lenadubai.dg", notes: "Fora do plano. Reservar antes" },
  { id: "R-3FILS", kind: "restaurant", name: "3 Fils", area: "Jumeirah Fishing Harbour", cuisine: "Pratinhos asiáticos / japoneses", price: "AED 300-500 para 2", status: "want", hours: "Todo dia 12:00-00:00", instagram: "3.fils", notes: "Fora do plano. Sem reserva" },
  { id: "R-LOWE", kind: "restaurant", name: "LOWE", area: "Wadi Al Safa 3 (bem para dentro)", cuisine: "Lenha, da fazenda à mesa", price: "AED 500-700 para 2", status: "want", hours: "Qua-dom", instagram: "lowedxb", place: "LOWE, KOA Canvas, Dubai", notes: "Fora do plano. Reserva online" },
  { id: "R-RUYA", kind: "restaurant", name: "Rüya", area: "St. Regis The Palm", cuisine: "Turca da Anatólia", price: "AED 400-600 para 2", status: "skipped" },
]

export const CHECKLIST: ChecklistItem[] = [
  { id: "c-docs", title: "Pôr na mala de mão: PID (já retirada), CNH e passaportes" },
  { id: "c-car", title: "Reservar o carro alugado (Octane, 1 a 4 fev)", due: "4 jan" },
  { id: "c-mosque", title: "Reservar horário na Mesquita Sheikh Zayed (1 fev, 11:00 ou depois)", due: "abre ~2 jan" },
  { id: "c-louvre", title: "Comprar ingressos do Louvre Abu Dhabi (1 fev)" },
  { id: "c-safari", title: "Reservar o passeio no deserto do Bab Al Shams (2 fev à tarde)" },
  { id: "c-view", title: "Decidir sobre o The View at The Palm (31 jan)" },
  { id: "c-dinners", title: "Ligar para reservar Al Beiruti (31 jan) e S.E.A Bistrot (3 fev)", notes: "Time Out Market, Window, Al Ustad e SALT são sem reserva" },
  { id: "c-gh-terms", title: "Confirmar com o Grand Heights: quarto não fumante e regras de cancelamento" },
  { id: "c-esim", title: "Instalar os eSIMs Airalo (namorada 10GB/15d, Luiz ilimitado 7d)" },
  { id: "c-insurance", title: "Salvar a apólice do seguro Prudential offline" },
  { id: "c-voice", title: "Baixar a voz em árabe nos dois iPhones", notes: "Ajustes > Acessibilidade > Conteúdo Falado > Vozes > Árabe" },
  { id: "c-app", title: "Abrir este app nos dois celulares alguns dias antes do voo", notes: "O iOS pode apagar dados de apps parados na tela inicial" },
  { id: "c-cash", title: "Ter um pouco de dinheiro em AED (abra, souks, gorjetas)" },
]

/** Prepaid bookings, seeded into the expense table as "before trip". Each id is seeded once per phone; new ids added later reach phones that already have the app. */
export const SEED_EXPENSES: Omit<Expense, "updatedAt">[] = [
  { id: "seed-fl-qatar", at: "2026-11-20T12:00", amount: 9375.3, currency: "BRL", category: "Transportation", method: "BR credit card", note: "Passagens Qatar 7JKZJP, 2 adultos (R$ 4.687,65 cada)", phase: "before", source: "seed", bookingId: "FL-OUT" },
  { id: "seed-st-gh-2", at: "2026-11-27T12:00", amount: 3583.83, currency: "BRL", category: "Lodging", method: "BR credit card", note: "Grand Heights, 7 noites (pré-pago)", phase: "before", source: "seed", bookingId: "ST-GH" },
  { id: "seed-st-bas", at: "2026-11-21T12:00", amount: 3704.87, currency: "BRL", category: "Lodging", method: "BR credit card", note: "Bab Al Shams, 1 noite (pré-pago)", phase: "before", source: "seed", bookingId: "ST-BAS" },
  { id: "seed-a-burj", at: "2026-11-22T12:00", amount: 378, currency: "AED", category: "Activities", method: "BR credit card", note: "Ingressos Burj Khalifa x2 (conferir cartão)", phase: "before", source: "seed", bookingId: "A-BURJ" },
  { id: "seed-a-frame-2", at: "2026-12-13T12:00", amount: 105, currency: "AED", category: "Activities", method: "Arq card", note: "Ingressos Dubai Frame x2 (Arq da Marieli)", phase: "before", source: "seed", bookingId: "A-FRAME" },
]

/**
 * Seeds that were later cancelled or replaced by a corrected one (which needs a new id to reach phones). Phones that already have one of these rows,
 * still unchanged, turn it into a tombstone so sync removes it from the shared trip too.
 */
export const RETIRED_SEEDS: { id: string; amount: number; currency: Expense["currency"]; reason: string }[] = [
  { id: "seed-a-hadheerah", amount: 1512.6, currency: "BRL", reason: "GetYourGuide GYGLMRLAN3MZ cancelado em 15 dez; jantar agora é reserva direta" },
  { id: "seed-st-gh", amount: 4285.37, currency: "BRL", reason: "Grand Heights: substituído pela reserva 72081595349179 (seed-st-gh-2)" },
  { id: "seed-a-frame", amount: 105, currency: "AED", reason: "Pago com o cartão Arq, não com o cartão BR (seed-a-frame-2)" },
]

/** True when a stored expense is a retired seed that still holds the original charge and is not deleted yet. */
export function shouldRetire(e: Pick<Expense, "id" | "amount" | "currency" | "deleted">) {
  const r = RETIRED_SEEDS.find((x) => x.id === e.id)
  return !!r && !e.deleted && e.amount === r.amount && e.currency === r.currency
}

export function dayByDate(date: string) {
  return DAYS.find((d) => d.date === date)
}

export function bookingById(id?: string) {
  return id ? BOOKINGS.find((b) => b.id === id) : undefined
}

export function wishById(id: string) {
  return WISHLIST.find((w) => w.id === id)
}

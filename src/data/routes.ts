// How to get around each day: the legs between stops, in order, and the stops of the whole-day map.
// Same content as the daily maps page (Dec 27, 2026). Times are estimates without live traffic.
// Prices are for two, mostly Careem quotes from Dec 14 taken at rush hour.
import type { DayRoute, RouteStop } from "@/lib/types"

const S = {
  airport: { name: "DXB Terminal 1", query: "Dubai International Airport Terminal 1" },
  hotel: { name: "Hotel", query: "Grand Heights Hotel Apartments, Barsha Heights, Dubai" },
  carrefour: { name: "Carrefour (Mall of the Emirates)", query: "Carrefour Mall of the Emirates" },
  marina: { name: "Dubai Marina", query: "Dubai Marina Walk" },
  baitMaryam: { name: "Bait Maryam", query: "Bait Maryam, Cluster D, JLT, Dubai" },
  alloBeirut: { name: "Allo Beirut", query: "Allo Beirut, JBR, Dubai" },
  kiteBeach: { name: "Kite Beach", query: "Kite Beach Dubai" },
  burj: { name: "Burj Khalifa + Dubai Mall", query: "Burj Khalifa At the Top, Dubai Mall" },
  timeOut: { name: "Time Out Market", query: "Time Out Market Dubai, Souk Al Bahar" },
  outlet: { name: "Dubai Outlet Mall", query: "Dubai Outlet Mall" },
  view: { name: "The View / Palm Jumeirah Mall", query: "The View at The Palm" },
  westBeach: { name: "Palm West Beach", query: "Palm West Beach" },
  octane: { name: "Octane (Al Quoz)", query: "Octane Rent a Car, Al Quoz, Dubai" },
  mosque: { name: "Mesquita Sheikh Zayed", query: "Sheikh Zayed Grand Mosque, Abu Dhabi" },
  alQana: { name: "Al Qana", query: "Al Qana, Abu Dhabi" },
  louvre: { name: "Louvre Abu Dhabi", query: "Louvre Abu Dhabi" },
  babAlShams: { name: "Bab Al Shams", query: "Bab Al Shams Desert Resort, Dubai" },
  seaBistrot: { name: "S.E.A Bistrot", query: "S.E.A Bistrot, Jumeirah 3, Dubai" },
  frame: { name: "Dubai Frame", query: "Dubai Frame, Zabeel Park Gate 4" },
  globalVillage: { name: "Global Village", query: "Global Village Dubai" },
  fahidi: { name: "Al Fahidi", query: "Al Fahidi Historical Neighbourhood" },
  ustad: { name: "Al Ustad Special Kebab", query: "Al Ustad Special Kebab, Bur Dubai" },
  seef: { name: "Al Seef", query: "Al Seef Dubai" },
  abra: { name: "Estação de abra (Bur Dubai)", query: "Dubai Old Souk Abra Station" },
  souks: { name: "Souks de especiarias e ouro", query: "Dubai Gold Souk" },
  window: { name: "Window", query: "Window, Alserkal Avenue, Al Quoz" },
  madinat: { name: "Souk Madinat Jumeirah", query: "Souk Madinat Jumeirah" },
  salt: { name: "SALT (Kite Beach)", query: "SALT, Kite Beach, Dubai" },
} satisfies Record<string, RouteStop>

export const ROUTES: DayRoute[] = [
  {
    date: "2027-01-29",
    stops: [S.airport, S.hotel, S.carrefour, S.hotel, S.marina, S.baitMaryam],
    legs: [
      { from: S.airport, to: S.hotel, mode: "taxi", time: "30-40 min", cost: "~AED 133" },
      { from: S.hotel, to: S.carrefour, mode: "metro", time: "15 min + 12 min a pé", cost: "AED 6", notes: "Dubai Internet City → Mall of the Emirates" },
      { from: S.carrefour, to: S.hotel, mode: "taxi", time: "10 min", cost: "~AED 25", notes: "De táxi por causa das compras" },
      { from: S.hotel, to: S.marina, mode: "metro", time: "15-20 min + 20 min a pé", cost: "AED 6", notes: "Dubai Internet City → DMCC" },
      { from: S.marina, to: S.baitMaryam, mode: "walk", time: "15-20 min", option: "Bait Maryam", notes: "Atravessar para JLT pela estação DMCC" },
      { from: S.baitMaryam, to: S.hotel, mode: "metro", time: "15-20 min + 12 min a pé", cost: "AED 6", option: "Bait Maryam", notes: "DMCC → Dubai Internet City" },
      { from: S.marina, to: S.alloBeirut, mode: "walk", time: "15-20 min", option: "Allo Beirut", notes: "Pela orla até JBR" },
      { from: S.alloBeirut, to: S.hotel, mode: "metro", time: "25-30 min + 12 min a pé", cost: "~AED 10", option: "Allo Beirut", notes: "Tram de JBR até DMCC, depois metrô. Táxi: ~AED 30" },
    ],
  },
  {
    date: "2027-01-30",
    stops: [S.hotel, S.kiteBeach, S.burj, S.timeOut],
    legs: [
      { from: S.hotel, to: S.kiteBeach, mode: "taxi", time: "20 min", cost: "~AED 40" },
      { from: S.kiteBeach, to: S.burj, mode: "taxi", time: "20 min", cost: "~AED 42", notes: "Chegar até 13:30 por causa da fila de segurança" },
      { from: S.burj, to: S.timeOut, mode: "walk", time: "5-10 min", notes: "Pela ponte sobre o lago da fonte" },
      { from: S.timeOut, to: S.hotel, mode: "metro", time: "30 min + caminhadas", cost: "AED 15", notes: "Burj Khalifa/Dubai Mall → Dubai Internet City. A estação fica longe, por dentro do shopping. Táxi: ~AED 55" },
    ],
  },
  {
    date: "2027-01-31",
    stops: [S.hotel, S.outlet, S.hotel, S.view, S.westBeach, S.view],
    legs: [
      { from: S.hotel, to: S.outlet, mode: "taxi", time: "30-35 min", cost: "~AED 95", notes: "Sair ~09:30. Não tem metrô perto" },
      { from: S.outlet, to: S.hotel, mode: "taxi", time: "30-35 min", cost: "~AED 95" },
      { from: S.hotel, to: S.view, mode: "taxi", time: "15 min", cost: "~AED 30" },
      { from: S.view, to: S.westBeach, mode: "walk", time: "15 min" },
      { from: S.westBeach, to: S.view, mode: "walk", time: "15 min", notes: "O Al Beiruti fica no mesmo prédio do The View" },
      { from: S.view, to: S.hotel, mode: "taxi", time: "15 min", cost: "~AED 30" },
    ],
  },
  {
    date: "2027-02-01",
    stops: [S.hotel, S.octane, S.mosque, S.alQana, S.louvre, S.hotel],
    legs: [
      { from: S.hotel, to: S.octane, mode: "taxi", time: "10-15 min", cost: "~AED 25" },
      { from: S.octane, to: S.mosque, mode: "car", time: "1 h 15 a 1 h 30", notes: "~125 km pela E11. Sair até ~09:30 para chegar às 11:00" },
      { from: S.mosque, to: S.alQana, mode: "car", time: "~10 min" },
      { from: S.alQana, to: S.louvre, mode: "car", time: "~25 min" },
      { from: S.louvre, to: S.hotel, mode: "car", time: "1 h 20 a 1 h 30", notes: "~130 km. O Last Exit fica no caminho" },
    ],
  },
  {
    date: "2027-02-02",
    stops: [S.hotel, S.babAlShams],
    legs: [{ from: S.hotel, to: S.babAlShams, mode: "car", time: "45-55 min", notes: "Sair ~12:00 com a mala de uma noite" }],
  },
  {
    date: "2027-02-03",
    stops: [S.babAlShams, S.seaBistrot, S.hotel, S.frame, S.globalVillage, S.hotel],
    legs: [
      { from: S.babAlShams, to: S.seaBistrot, mode: "car", time: "50-60 min" },
      { from: S.seaBistrot, to: S.hotel, mode: "car", time: "20-25 min" },
      { from: S.hotel, to: S.frame, mode: "car", time: "25-30 min", notes: "Sair às 16:30, começo do rush" },
      { from: S.frame, to: S.globalVillage, mode: "car", time: "20-25 min", notes: "Sair ~18:45" },
      { from: S.globalVillage, to: S.hotel, mode: "car", time: "25-35 min", notes: "Sair ~22:15" },
    ],
  },
  {
    date: "2027-02-04",
    stops: [S.hotel, S.octane, S.fahidi, S.ustad, S.seef, S.abra, S.souks, S.window, S.hotel],
    legs: [
      { from: S.hotel, to: S.octane, mode: "car", time: "10-15 min", notes: "Sair ~08:30 e abastecer antes de devolver" },
      { from: S.octane, to: S.fahidi, mode: "taxi", time: "25-35 min", cost: "~AED 35-45" },
      { from: S.fahidi, to: S.ustad, mode: "walk", time: "~15 min" },
      { from: S.ustad, to: S.seef, mode: "walk", time: "~15 min" },
      { from: S.seef, to: S.abra, mode: "walk", time: "15 min", notes: "Pelo Textile Souk" },
      { from: S.abra, to: S.souks, mode: "abra", time: "5 min + 5 min a pé", cost: "AED 4", notes: "Em dinheiro" },
      { from: S.souks, to: S.window, mode: "taxi", time: "30-45 min", cost: "~AED 50-60", notes: "Sair ~18:15, horário de rush" },
      { from: S.window, to: S.hotel, mode: "taxi", time: "~15 min", cost: "~AED 25-30" },
    ],
  },
  {
    date: "2027-02-05",
    stops: [S.hotel, S.madinat, S.salt, S.hotel, S.airport],
    legs: [
      { from: S.hotel, to: S.madinat, mode: "taxi", time: "20 min", cost: "~AED 32" },
      { from: S.madinat, to: S.salt, mode: "taxi", time: "~10 min", cost: "~AED 15-25", notes: "Não precisa se escolherem o Al Makan" },
      { from: S.salt, to: S.hotel, mode: "taxi", time: "20-30 min", cost: "~AED 40", notes: "Sair até ~17:30" },
      { from: S.hotel, to: S.airport, mode: "taxi", time: "35-45 min", cost: "~AED 85", notes: "Sair até 18:15" },
    ],
  },
]

export function routeOf(date: string) {
  return ROUTES.find((r) => r.date === date)
}

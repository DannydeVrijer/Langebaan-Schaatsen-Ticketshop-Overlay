/**
 * FICTIEF VOORBEELD – geen echte verkoop.
 * Producten, prijzen, programma en indeling zijn overgenomen uit de huidige Paylogic-shop
 * (tickets.schaatsen.nl, gecontroleerd 5 okt 2026). Zondag aangenomen gelijk aan zaterdag.
 * Beschikbaarheid parkeren en mindervaliden volgt het patroon van zaterdag.
 */

export type DayKey = 'vr' | 'za' | 'zo' | 'pp';
export type Zone = 'noord' | 'zuid' | 'west' | 'oost' | 'vip' | 'mv';
export type Group = 'staan' | 'zitten' | 'beleven' | 'toegankelijk';

export const event = {
  name: 'World Cup Kwalificatietoernooi',
  short: 'WCKT',
  dates: '30 okt – 1 nov 2026',
  venue: 'Thialf, Heerenveen',
  doorsNote: 'Thialf is 1,5 uur voor de eerste start open.',
  stakes: 'Wie pakt de startbewijzen voor de World Cups?',
  calStart: '20261030', calEnd: '20261102',
  official: 'Officiële ticketverkoop · KNSB & House of Sports',
  thanksVideo: '' as string, // url van de bedankvideo (20 sec); leeg = placeholder. Open: wie spreekt hem in?
  heroVideo: '' as string,   // optionele stille sfeerloop (volle tribune) boven de dagkeuze; leeg = foto
  nextEvents: [{ name: 'EK Allround & Sprint', dates: '8 – 10 jan 2027', url: 'https://schaatsen.nl/tickets' }, { name: 'NK Afstanden', dates: '22 – 24 jan 2027', url: 'https://schaatsen.nl/tickets' }], // [data en links checken]
  nsUrl: 'https://www.ns.nl/reisplanner#/?vertrek=&aankomst=Heerenveen', // reistip, pas ná de koop (geen uitgang in de kooproute)
  shareText: (dag: string, plek: string, link: string) => `Ik ga ${dag} naar het World Cup Kwalificatietoernooi in Thialf, ${plek}. Ga je mee? Via deze link kies je dezelfde dag en plek: ${link}`,
};

export type Day = {
  key: Exclude<DayKey, 'pp'>;
  name: string;      // Vrijdag
  date: string;      // 30 okt
  long: string;      // Vrijdag 30 oktober
  time: string;
  races: string[];
  teaser: string;    // voorpret (OI: anticiperend enthousiasme)
  tagline: string;   // één regel: wat maak je déze dag mee (maakt de tegels onderscheidend)
  riders: string[];  // bekende rijders zodra de deelnemerslijst er is; leeg = niet tonen
  recommended?: string; // 'Aanrader'-label met reden: één dag krijgt een rand, de rest blijft rustig
  timeline: [string, string][]; // zo ziet jouw dag eruit (bedankpagina): [tijd, wat]
};

export const days: Day[] = [
  { key: 'vr', name: 'Vrijdag', date: '30 okt', long: 'Vrijdag 30 oktober', time: '18:00 – 22:18',
    races: ['5000 m mannen', '1e 500 m mannen', '1500 m vrouwen', '2e 500 m mannen'],
    teaser: 'Avondsessie: de lange 5000 m en twee keer de sprint bij de mannen.',
    tagline: 'Openingsavond · de 5000 m',
    riders: ['[Rijder 1]', '[Rijder 2]', '[Rijder 3]'],
    timeline: [['16:30', 'Thialf open'], ['18:00', 'Eerste start: 5000 m mannen'], ['±21:45', 'Slotrit: 500 m mannen, 2e run'], ['22:18', 'Einde, huldiging']] },
  { key: 'za', name: 'Zaterdag', date: '31 okt', long: 'Zaterdag 31 oktober', time: '14:00 – 17:38',
    races: ['3000 m vrouwen', '1e 500 m vrouwen', '1500 m mannen', '2e 500 m vrouwen'],
    teaser: 'Middag vol vrouwensprint en de 1500 m bij de mannen.',
    tagline: 'Sprintmiddag · 500 m vrouwen',
    riders: ['[Rijdster 1]', '[Rijdster 2]', '[Rijder 3]'],
    timeline: [['12:30', 'Thialf open'], ['14:00', 'Eerste start: 500 m vrouwen'], ['±17:10', 'Slotrit: 500 m vrouwen, 2e run'], ['17:38', 'Einde, huldiging']] },
  { key: 'zo', name: 'Zondag', date: '1 nov', long: 'Zondag 1 november', time: '12:00 – 16:01',
    races: ['10.000 m mannen', '5000 m vrouwen', '1000 m vrouwen', '1000 m mannen', 'Massastart vrouwen', 'Massastart mannen', 'Ploegenachtervolging vrouwen', 'Ploegenachtervolging mannen'],
    teaser: 'Slotdag met 8 onderdelen, van de 10 km tot de massastart.',
    tagline: 'Slotdag · massastart en 10 km',
    riders: ['[Rijder 1]', '[Rijdster 2]'],
    recommended: 'Aanrader · 8 onderdelen, de ontknoping',
    timeline: [['10:30', 'Thialf open'], ['12:00', 'Eerste start: 1500 m vrouwen'], ['±15:30', 'Massastarts: de ontknoping'], ['16:01', 'Einde, huldiging']] },
];

/**
 * proof = echte sociale bewijskracht per vak: aantallen uit Paylogic (capaciteit × bezetting vorig toernooi)
 * en een bezoekersquote (magievanschaatsen.nl). Alleen tonen als het klopt; [ ] = nog aan te leveren.
 */
/** view = foto/360°-beeld vanaf de plek (teamsessie: regelen via TEN/Ann, Wouter bij NK Allround). Leeg = placeholder tonen. */
export const zoneInfo: Record<Zone, { title: string; place: string; group: Group; pitch: string; vakken?: string; tip?: string; short: string; proof?: string; quote?: keyof typeof quotes; view?: string; popular?: string }> = {
  noord: { title: 'Ireen Wüst bocht', short: 'Staan in de bocht, waar het feest is', place: 'Staanplaats Noord', group: 'staan', pitch: 'Staan in de bocht, dicht op de schaatsers. Hier is het feest het luidst.', tip: 'Onze tip voor sfeer', popular: '[Meest gekozen]', proof: 'Vorig toernooi [2.100] fans op zaterdag · uitverkocht in [jaar]', quote: 'noord' },
  zuid: { title: 'Sven Kramer bocht', short: 'Staan in de bocht, op topsnelheid', place: 'Staanplaats Zuid', group: 'staan', pitch: 'Staan in de bocht waar de schaatsers met topsnelheid langs komen.', proof: 'Vorig toernooi [1.800] fans op zaterdag', quote: 'zuid' },
  west: { title: 'Tribune West', short: 'Zitplaats met overzicht over de baan', place: 'Zitplaats West', group: 'zitten', pitch: 'Vaste zitplaats aan het rechte eind, met overzicht over de hele baan.', vakken: 'Vak K – N', proof: '[x.xxx] zitplaatsen · vorig toernooi [xx]% bezet', quote: 'zitten' },
  oost: { title: 'Tribune Oost', short: 'Zitplaats aan de finishzijde', place: 'Zitplaats Oost', group: 'zitten', pitch: 'Zitplaats aan de finishzijde. Je ziet elke eindsprint recht voor je.', vakken: 'Vak A – E', tip: 'Onze tip: finish recht voor je', proof: 'Vorig toernooi als eerste uitverkocht [check]', quote: 'zitten' },
  vip: { title: 'VIP-arrangement', short: 'Lounge, catering en zitplaats Oost', place: '2e etage · Zitplaats Oost', group: 'beleven', pitch: 'Ontvangst, lounge met zicht op de baan, catering en een zitplaats aan de finish.' },
  mv: { title: 'Mindervaliden tribune', short: 'Toegankelijke plek met goed zicht', place: 'In de Sven Kramer bocht (linkerzijde)', group: 'toegankelijk', pitch: 'Een toegankelijke plek met goed zicht op de baan.' },
};

export const groups: { key: Group; label: string; hint: string }[] = [
  { key: 'staan', label: 'Staan', hint: 'Sfeer in de bocht' },
  { key: 'zitten', label: 'Zitten', hint: 'Eigen plek, overzicht' },
  { key: 'beleven', label: 'Beleven', hint: 'Alles geregeld' },
  { key: 'toegankelijk', label: 'Toegankelijk', hint: 'Mindervaliden' },
];

export type Audience = 'volw' | 'kids' | 'mv-los' | 'mv-beg';
export const audienceLabel: Record<Audience, string> = {
  volw: 'Volwassene (13+)', kids: 'Kind (6 t/m 12 jaar)', 'mv-los': 'Mindervalide', 'mv-beg': 'Mindervalide + begeleider',
};

export type Product = {
  id: string; day: DayKey; zone: Zone; audience: Audience;
  price: number; fee: number; max: number;
  soldOut?: boolean; limited?: boolean;
};

type Row = [Zone, Audience, number, number, number?];
const dayRows: Row[] = [
  ['noord', 'volw', 25, 2.5], ['noord', 'kids', 12.5, 1],
  ['zuid', 'volw', 25, 2.5], ['zuid', 'kids', 12.5, 1],
  ['west', 'volw', 35, 2.5], ['oost', 'volw', 52, 2.5],
  ['vip', 'volw', 232.87, 2.5, 10],
  ['mv', 'mv-los', 25, 2.5, 2], ['mv', 'mv-beg', 50, 5, 2],
];
const ppRows: Row[] = [
  ['noord', 'volw', 55, 2.5], ['noord', 'kids', 25.5, 1],
  ['zuid', 'volw', 55, 2.5], ['zuid', 'kids', 25.5, 1],
  ['west', 'volw', 85, 2.5],
  ['mv', 'mv-los', 55, 2.5, 2], ['mv', 'mv-beg', 110, 5, 2],
];

/** Zaterdag: mindervaliden uitverkocht (zoals in de echte shop). */
const soldOut = new Set(['za-mv-mv-los', 'za-mv-mv-beg']);

export const products: Product[] = [
  ...(['vr', 'za', 'zo'] as const).flatMap((d) => dayRows.map(([zone, audience, price, fee, max]) => ({
    id: `${d}-${zone}-${audience}`, day: d, zone, audience, price, fee, max: max ?? 10,
    soldOut: soldOut.has(`${d}-${zone}-${audience}`), limited: zone === 'vip',
  }))),
  ...ppRows.map(([zone, audience, price, fee, max]) => ({ id: `pp-${zone}-${audience}`, day: 'pp' as const, zone, audience, price, fee, max: max ?? 10 })),
];

export const kidsRules = ['0 t/m 5 jaar: gratis toegang', '6 t/m 12 jaar: kindticket', '13 jaar en ouder: regulier ticket', 'Er kan om een legitimatiebewijs worden gevraagd.'];

export const vipStack = [
  { t: 'Ontvangst bij de VIP-hospitality balie', s: 'Geen rij, je wordt opgevangen.' },
  { t: 'Exclusieve lounge met zicht op de baan', s: 'Warm binnen, en toch alles zien.' },
  { t: 'Gereserveerde zitplaats Oost', s: 'Aan de start/finishzijde.' },
  { t: 'Volledig verzorgde catering en entertainment', s: 'Eten en drinken zitten erbij.' },
  { t: 'Voor- en nabeschouwing door een oud-topschaatser', s: 'Achter de schermen meekijken.' },
  { t: 'Parkeerticket', s: '1 per 2 VIP-arrangementen.' },
];

/* ---------- parkeren ---------- */
export type ParkingProduct = { id: string; day: Exclude<DayKey, 'pp'>; lot: string; price: number; soldOut: boolean };
const lots = ['P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'];
const lotSoldOut = new Set(['P2', 'P3', 'P4', 'P7']); // patroon zaterdag
export const parking: ParkingProduct[] = (['vr', 'za', 'zo'] as const).flatMap((d) =>
  lots.map((lot) => ({ id: `park-${d}-${lot}`, day: d, lot, price: 10, soldOut: lotSoldOut.has(lot) })),
);

/* ---------- echte quotes (magievanschaatsen.nl, seizoen '24/25) ---------- */
export const quotes: Record<string, { q: string; who: string }> = {
  noord: { q: 'We staan altijd met vrienden uit Dirkshorn in de Ireen Wüst-bocht, zodat iedereen ons op tv weet te vinden.', who: 'Bianca & Mariëlle, fans' },
  zuid: { q: 'Ik kom voor de sfeer en de ambiance. En het is mooi om persoonlijke records van dichtbij te zien.', who: 'Robert, fan' },
  zitten: { q: 'De gezelligheid en de sfeer, dat maakt Thialf zo magisch.', who: 'Linda en Fily, fans' },
  thialf: { q: 'Als schaatser is het zo bijzonder om voor een vol Thialf te mogen rijden. Echt een tunnel van kabaal waar je doorheen gaat!', who: 'Kjeld Nuis' },
};

export const paymentMethods = [
  { id: 'ideal', name: 'iDEAL' }, { id: 'applepay', name: 'Apple Pay' }, { id: 'mc', name: 'Mastercard' }, { id: 'visa', name: 'VISA' }, { id: 'paypal', name: 'PayPal' },
  // Apple Pay: [check of Paylogic dit aanbiedt]
];

export const RESERVATION_MIN = 20;

/** Prijs als tekst zoals bol.com: geen €-teken; hele euro's als "25,-", anders "12,50". */
export const euro = (n: number) => {
  const c = Math.round(n * 100);
  const whole = Math.trunc(c / 100).toLocaleString('nl-NL');
  return c % 100 === 0 ? `${whole},-` : `${whole},${String(Math.abs(c % 100)).padStart(2, '0')}`;
};
export const dayOf = (k: DayKey) => days.find((d) => d.key === k);
export const productTitle = (p: Product) => zoneInfo[p.zone].title;
export const dayLabel = (k: DayKey) => (k === 'pp' ? 'Passe-partout · alle 3 dagen' : dayOf(k)!.long);

/* ---------- winkel-USP's (bol.com: belofte herhalen door de hele flow) ---------- */
export const usps = ['E-ticket direct in je mail', 'Veilig betalen met iDEAL', 'Kinderen t/m 5 jaar gratis'];

/* ---------- veelgestelde vragen op het moment van twijfel ---------- */
export const faq = [
  { q: 'Wanneer krijg ik mijn tickets?', a: 'Direct na betalen als e-ticket in je mail. Toon ze op je telefoon bij de ingang.' },
  { q: 'Kan ik mijn ticket doorverkopen of overdragen?', a: 'Kun je toch niet? Dan mag je je e-ticket doorgeven aan iemand anders; stuur gewoon de mail door. Doorverkopen boven de ticketprijs is niet toegestaan en tickets van onofficiële sites worden bij de ingang niet gegarandeerd. [concept: beleid bevestigen bij KNSB/Paylogic, voorwaarden linken]' },
  { q: 'Moet mijn kind een ticket hebben?', a: 'Kinderen t/m 5 jaar hebben gratis toegang. Van 6 t/m 12 jaar koop je een kindticket, vanaf 13 jaar een regulier ticket.' },
  { q: 'Hoe laat moet ik er zijn?', a: 'Thialf is 1,5 uur voor de eerste start open. Kom op tijd, zeker op zaterdag en zondag.' },
  { q: 'Wat als ik niet kan komen?', a: 'Met annuleringsbescherming (+2,- bij afrekenen) krijg je tot 100% terug bij o.a. ziekte of OV-vertraging. Voorwaarden van XCover.' },
];

/** @deprecated gebruik useCatalog().ppCompare (werkt ook met live data). */
export const ppCompare = (zone: Zone, audience: Audience) => {
  const pp = products.find((p) => p.day === 'pp' && p.zone === zone && p.audience === audience);
  const los = products.filter((p) => p.day !== 'pp' && p.zone === zone && p.audience === audience).reduce((s, p) => s + p.price, 0);
  return pp && los > pp.price ? { pp: pp.price, los, save: Math.round((los - pp.price) * 100) / 100 } : null;
};

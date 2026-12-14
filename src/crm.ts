/**
 * "CRM" van de demo: wat in productie naar Brevo gaat (contact + attributen + lijsten),
 * staat hier in localStorage zodat de flow te simuleren is. Zie BREVO.md voor de echte koppeling.
 *
 *  - lead:      e-mail + mandje, opgeslagen zodra het e-mailveld is ingevuld → "je mandje staat klaar"-mail
 *  - waitlist:  inschrijvingen per dag/vak bij uitverkocht → bericht zodra er plek is
 *  - profile:   optionele vragen ná de koop (geboortejaar, postcode, hoe vaak) → segmentatie
 */
import type { DayKey, Zone } from './data/event';

const get = <T,>(k: string): T | null => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const put = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privé-modus: dan geen herinnering */ } };
const del = (k: string) => { try { localStorage.removeItem(k); } catch { /* idem */ } };

export type Lead = { email: string; first?: string; qty: Record<string, number>; at: number; reminded?: boolean };
export const saveLead = (l: Omit<Lead, 'at'>) => put('shop_lead', { ...l, at: Date.now() } as Lead);
export const getLead = () => get<Lead>('shop_lead');
export const clearLead = () => del('shop_lead');

export type Waitlist = { email: string; first: string; day: DayKey; zone: Zone; at: number };
export const addWaitlist = (w: Omit<Waitlist, 'at'>) => { const all = getWaitlist().filter((x) => !(x.day === w.day && x.zone === w.zone && x.email === w.email)); put('shop_waitlist', [...all, { ...w, at: Date.now() }]); };
export const getWaitlist = () => get<Waitlist[]>('shop_waitlist') ?? [];
/** Naam van de Brevo-lijst waar de inschrijving in komt. */
export const waitlistList = (day: DayKey, zone: Zone) => `wachtlijst-wckt-2026-${day}-${zone}`;

export type Profile = { birthYear?: string; gender?: string; zip4?: string; visits?: 'eerste' | 'soms' | 'vaak'; with?: 'alleen' | 'partner' | 'gezin' | 'vrienden'; favorite?: string };
export const saveProfile = (p: Profile) => put('shop_profile', p);
export const getProfile = () => get<Profile>('shop_profile');

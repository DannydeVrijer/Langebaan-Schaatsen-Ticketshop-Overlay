/**
 * Meten: GA4 e-commerce-events via de dataLayer (GTM) + een logboek voor de demo.
 *
 * In productie leest Google Tag Manager `window.dataLayer`; GA4 en Meta (pixel + CAPI via de BFF)
 * hangen daaraan. Hier wordt niets verstuurd: de events staan in de dataLayer en in het
 * "Meetpunten"-overzicht onderaan elke pagina (demo). Zie TRACKING.md.
 */
import { useEffect, useState } from 'react';
import { audienceLabel, dayOf, zoneInfo, type DayKey } from './data/event';
import type { Line } from './state';
import { allVariants } from './ab';

declare global { interface Window { dataLayer?: Record<string, unknown>[] } }

export type Tracked = { at: number; name: string; params: Record<string, unknown> };
const log: Tracked[] = [];
const subs = new Set<() => void>();

export function track(name: string, params: Record<string, unknown> = {}) {
  const full = { ...params, ref: referrer() ?? undefined, experiment: allVariants() };
  window.dataLayer = window.dataLayer ?? [];
  if ('ecommerce' in full) window.dataLayer.push({ ecommerce: null }); // GA4-advies: eerst leegmaken
  window.dataLayer.push({ event: name, ...full });
  log.unshift({ at: Date.now(), name, params: full });
  if (log.length > 60) log.pop();
  subs.forEach((f) => f());
}

/** GA4 item-object voor een regel uit het mandje. */
export const itemOf = (l: Line) => l.kind === 'ticket'
  ? { item_id: l.item.id, item_name: `${zoneInfo[l.item.zone].title} · ${audienceLabel[l.item.audience]}`, item_category: 'ticket', item_category2: dayName(l.item.day), item_category3: l.item.zone, price: l.item.price, quantity: l.qty }
  : { item_id: l.item.id, item_name: `Parkeren ${l.item.lot}`, item_category: 'parkeren', item_category2: dayName(l.item.day), price: l.item.price, quantity: l.qty };

const dayName = (k: DayKey) => (k === 'pp' ? 'passe-partout' : dayOf(k)!.name.toLowerCase());
export const value = (lines: Line[]) => Math.round(lines.reduce((s, l) => s + l.item.price * l.qty, 0) * 100) / 100;

/** Live-overzicht van verstuurde events (demo-paneel). */
export function useTrackLog() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return log;
}

/* ---------- vriendenlink: ?ref=<ordernummer>&vak=<zone> ---------- */
const REF = 'shop_ref';
export function rememberReferrer(code: string) { try { sessionStorage.setItem(REF, code); } catch { /* privé-modus */ } }
export function referrer(): string | null { try { return sessionStorage.getItem(REF); } catch { return null; } }

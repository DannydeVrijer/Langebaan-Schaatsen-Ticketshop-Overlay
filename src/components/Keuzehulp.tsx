import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { days, zoneInfo, type Zone } from '../data/event';
import { useCatalog } from '../catalog';
import { Icon, Sheet } from './ui';
import { Price } from './Price';
import { track } from '../track';

/**
 * Keuzehulp: twee vragen → één aanrader (teamsessie dec 2026). Geen verkooppraatje: het advies volgt
 * uit wat de bezoeker zelf belangrijk vindt, en de andere vakken blijven een tik verderop.
 */
type Q1 = 'staan' | 'zitten' | 'verwennen';
type Q2 = 'sfeer' | 'finish' | 'overzicht' | 'prijs';

const pick = (a: Q1, b: Q2): Zone => {
  if (a === 'verwennen') return 'vip';
  if (a === 'staan') return b === 'finish' ? 'zuid' : 'noord';
  return b === 'finish' ? 'oost' : 'west';
};
const reason: Record<Zone, string> = {
  noord: 'De luidste bocht: hier staat de harde kern en voel je elke rit.',
  zuid: 'Op topsnelheid vlak langs je, met de finish in zicht aan het einde van de bocht.',
  west: 'Zitplaats met overzicht over de hele baan, de voordeligste tribune.',
  oost: 'Zitplaats aan de finishzijde: elke eindsprint recht voor je.',
  vip: 'Lounge, catering en een zitplaats op de 2e etage Oost: alles geregeld.',
  mv: 'Toegankelijke plek met goed zicht, vóór de Sven Kramer bocht.',
};

export function Keuzehulp({ onClose }: { onClose: () => void }) {
  const nav = useNavigate();
  const { minAdult, products } = useCatalog();
  const [a, setA] = useState<Q1 | null>(null);
  const [b, setB] = useState<Q2 | null>(null);
  const zone = a && (a === 'verwennen' || b) ? pick(a, b ?? 'sfeer') : null;
  const zi = zone ? zoneInfo[zone] : null;
  const from = zone ? Math.min(...products.filter((p) => p.zone === zone && p.audience === 'volw' && !p.soldOut).map((p) => p.price)) : null;
  const go = (day: string) => { track('keuzehulp_result', { zone, day, q1: a, q2: b }); onClose(); nav(`/tickets/${day}?vak=${zone}`); };
  const seg = <T extends string>(val: T | null, set: (v: T) => void, opts: [T, string, string][]) => (
    <div className="kh-opts" role="radiogroup">
      {opts.map(([v, l, s]) => <button key={v} type="button" role="radio" aria-checked={val === v} className={val === v ? 'on' : ''} onClick={() => set(v)}><b>{l}</b><small>{s}</small></button>)}
    </div>
  );
  return (
    <Sheet title="Help me kiezen" eyebrow="Twee vragen" onClose={onClose}>
      <p className="lbl">Hoe wil je kijken?</p>
      {seg<Q1>(a, (v) => { setA(v); if (v === 'verwennen') setB(null); }, [['staan', 'Staan', 'In de bocht, dicht op het ijs'], ['zitten', 'Zitten', 'Vaste plek met overzicht'], ['verwennen', 'Verwend worden', 'VIP met lounge en catering']])}
      {a && a !== 'verwennen' && (<>
        <p className="lbl">Wat vind je het belangrijkst?</p>
        {seg<Q2>(b, setB, [['sfeer', 'Sfeer', 'Zingen, trommels, de harde kern'], ['finish', 'De finish zien', 'Elke eindsprint recht voor je'], ['overzicht', 'Overzicht', 'De hele baan in beeld'], ['prijs', 'De prijs', 'Zo voordelig mogelijk']])}
      </>)}
      {zi && zone && (
        <div className="kh-result">
          <span className="eyebrow">Onze aanrader voor jou</span>
          <b className="display kh-title">{zi.title}</b>
          <p>{reason[zone]}</p>
          <p className="kh-price">{from != null && Number.isFinite(from) ? <><small>vanaf</small> <Price v={from} /> <small>p.p.</small></> : <small>Vandaag uitverkocht, kies een andere dag</small>}</p>
          <p className="lbl">Welke dag?</p>
          <div className="alt-btns">
            {days.map((d) => <button key={d.key} type="button" className="btn btn-secondary sm" disabled={minAdult(d.key) == null} onClick={() => go(d.key)}>{d.name}</button>)}
            <button type="button" className="btn btn-secondary sm" onClick={() => go('pp')}>Alle 3 dagen</button>
          </div>
          <p className="small muted">Niet jouw plek? Op de dagpagina staan alle vakken met prijs en plattegrond. <Icon name="info" size={13} /></p>
        </div>
      )}
    </Sheet>
  );
}

import { Price } from '../components/Price';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { audienceLabel, dayLabel, dayOf, euro, faq, usps, zoneInfo, type DayKey } from '../data/event';
import { useCatalog } from '../catalog';
import { friendly, getBill } from '../api/paylogic';
import { ActionBar, Icon, ShopBar, StepBar, Stepper } from '../components/ui';
import { mmss, useShop, type Line } from '../state';
import { itemOf, track, value } from '../track';

const order: DayKey[] = ['vr', 'za', 'zo', 'pp'];

export default function Cart() {
  const shop = useShop();
  const nav = useNavigate();
  const { ppCompare, live, products, parking } = useCatalog();
  // Live: Paylogic rekent het definitieve totaal (bill). Verschil met onze som → Paylogic is leidend.
  const [bill, setBill] = useState<{ total: number; fees: number } | null>(null);
  const [billErr, setBillErr] = useState<string | null>(null);
  const key = shop.lines.map((l) => `${l.item.id}:${l.qty}`).join(',');
  useEffect(() => { if (shop.lines.length) track('view_cart', { ecommerce: { currency: 'EUR', value: value(shop.lines), items: shop.lines.map(itemOf) } }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!live || !shop.lines.length) { setBill(null); return; }
    let alive = true;
    getBill(shop.lines.map((l) => ({ id: l.item.id, qty: l.qty })))
      .then((b) => alive && (setBill({ total: Number((b.grand_total ?? b.total).amount), fees: Number(b.service_costs.total.amount) }), setBillErr(null)))
      .catch((e) => alive && setBillErr(friendly(e)));
    return () => { alive = false; };
  }, [key, live]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = bill?.total ?? shop.total;
  const fees = bill?.fees ?? shop.fees;

  if (shop.expired) {
    return (
      <main className="screen">
        <ShopBar back="/" />
        <section className="empty">
          <Icon name="clock" size={40} />
          <h1 className="display">Je reservering is verlopen</h1>
          <p className="muted">We hielden je plekken 20 minuten vast. Je keuzes staan nog klaar; we checken of ze er nog zijn.</p>
          <button type="button" className="btn btn-primary" onClick={shop.restore}>Zet mijn keuzes terug</button>
          <button type="button" className="link-btn center" onClick={() => { shop.dismissExpired(); nav('/'); }}>Opnieuw beginnen</button>
        </section>
      </main>
    );
  }

  if (!shop.count) {
    return (
      <main className="screen">
        <ShopBar back="/" />
        <section className="empty">
          <Icon name="ticket" size={40} />
          <h1 className="display">Je mandje is nog leeg</h1>
          <p className="muted">Kies eerst een dag en je plek in Thialf.</p>
          <Link to="/" className="btn btn-primary">Kies je dag <Icon name="chev" /></Link>
        </section>
      </main>
    );
  }

  const byDay = (k: DayKey) => shop.lines.filter((l) => (l.kind === 'ticket' ? l.item.day === k : l.item.day === k));
  const low = (shop.remaining ?? 0) < 5 * 60_000;
  const saved = shop.lines.reduce((s, l) => s + (l.kind === 'ticket' && l.item.day === 'pp' ? (ppCompare(l.item.zone, l.item.audience)?.save ?? 0) * l.qty : 0), 0);

  // "Mis de rest van het toernooi niet": één losse dag in het mandje en de passe-partout voor dat vak is er → upgrade met één tik (verliesaversie, maar met het echte bedrag).
  const dayTickets = shop.lines.filter((l) => l.kind === 'ticket' && l.item.day !== 'pp');
  const hasPp = shop.lines.some((l) => l.kind === 'ticket' && l.item.day === 'pp');
  const upg = !hasPp && dayTickets.length === 1 ? (() => {
    const l = dayTickets[0]; if (l.kind !== 'ticket') return null;
    const pp = products.find((p) => p.day === 'pp' && p.zone === l.item.zone && p.audience === l.item.audience && !p.soldOut);
    return pp ? { from: l, pp, extra: Math.round((pp.price - l.item.price) * 100) / 100 } : null;
  })() : null;
  const upgrade = () => { if (!upg) return; shop.setQty(upg.pp.id, upg.from.qty); shop.setQty(upg.from.item.id, 0); track('add_to_cart', { source: 'pp_upgrade', ecommerce: { currency: 'EUR', value: upg.extra * upg.from.qty, items: [itemOf({ kind: 'ticket', item: upg.pp, qty: upg.from.qty })] } }); };
  // Parkeren als vinkje in het mandje (geen verplichte stap): terrein kiezen uit wat op de bezoekdag nog vrij is.
  const visitDays = [...new Set(shop.lines.filter((l) => l.kind === 'ticket').flatMap((l) => (l.item.day === 'pp' ? ['vr', 'za', 'zo'] : [l.item.day])))];
  const lots = parking.filter((p) => visitDays.includes(p.day) && !p.soldOut);
  const parkLine = shop.lines.find((l) => l.kind === 'parking');
  const [lot, setLot] = useState<string>('');
  const lotId = lot || lots[0]?.id;
  const toggleParking = (on: boolean) => {
    if (!on) { if (parkLine) shop.setQty(parkLine.item.id, 0); return; }
    const p = parking.find((x) => x.id === lotId); if (!p) return;
    shop.setQty(p.id, 1); track('add_to_cart', { source: 'cart_checkbox', ecommerce: { currency: 'EUR', value: p.price, items: [itemOf({ kind: 'parking', item: p, qty: 1 })] } });
  };

  const title = (l: Line) => (l.kind === 'ticket' ? zoneInfo[l.item.zone].title : `Parkeren ${l.item.lot}`);
  const sub = (l: Line) => (l.kind === 'ticket' ? audienceLabel[l.item.audience] : 'Per auto');

  return (
    <main className="screen has-ab">
      <ShopBar back={-1} whyKey="cart" />
      <StepBar at={3} />

      <header className="day-head">
        <h1 className="display">Je mandje</h1>
      </header>

      {shop.remaining !== null && !live && (
        <p className={`hold ${low ? 'low' : ''}`} role="timer" aria-live="off">
          <Icon name="clock" size={18} />
          <span>We houden je plekken nog <b>{mmss(shop.remaining)}</b> voor je vast, zodat niemand anders ze intussen pakt.</span>
        </p>
      )}

      {order.filter((k) => byDay(k).length).map((k) => (
        <section key={k} className="cart-day">
          <h2 className="group-h"><span className="display">{k === 'pp' ? 'Passe-partout' : `${dayOf(k)!.name} ${dayOf(k)!.date}`}</span><small>{k === 'pp' ? dayLabel(k) : dayOf(k)!.time}</small></h2>
          <ul className="cart-lines">
            {byDay(k).map((l) => (
              <li key={l.item.id}>
                <div className="pr-info">
                  <span className="pr-aud">{title(l)}</span>
                  <span className="pr-fee">{sub(l)} · {euro(l.item.price)}</span>
                </div>
                <div className="cl-right">
                  <span className="cl-sum"><Price v={l.item.price * l.qty} /></span>
                  <Stepper value={l.qty} max={l.kind === 'ticket' ? l.item.max : 4} onChange={(n) => shop.setQty(l.item.id, n)} label={title(l)} />
                </div>
              </li>
            ))}
          </ul>
          {k !== 'pp' && <Link to={`/tickets/${k}`} className="link-btn">+ Meer voor {dayOf(k)!.name.toLowerCase()}</Link>}
        </section>
      ))}

      {upg && (
        <aside className="upg">
          <span className="eyebrow">Mis de rest van het toernooi niet</span>
          <p><b>Maak er een passe-partout van: + {euro(upg.extra)} p.p.</b> Dan zie je alle drie de dagen in de {zoneInfo[upg.pp.zone].title}, inclusief de slotdag met de massastarts. Drie losse dagen zouden {euro(upg.from.item.price * 3 - upg.pp.price)} meer kosten.</p>
          <button type="button" className="btn btn-secondary sm" onClick={upgrade}>Upgrade naar 3 dagen</button>
        </aside>
      )}

      {lots.length > 0 && (
        <label className="park-check">
          <input type="checkbox" checked={!!parkLine} onChange={(e) => toggleParking(e.target.checked)} />
          <span className="pc-txt"><b>Parkeerticket toevoegen · {euro(lots[0].price)} per auto</b><small>Reserveer vooraf; aan de deur is het vol of duurder. [check tarief]</small></span>
          {!parkLine && <select aria-label="Parkeerterrein" value={lotId} onChange={(e) => setLot(e.target.value)} onClick={(e) => e.preventDefault()}>{lots.map((p) => <option key={p.id} value={p.id}>{p.lot} · {dayOf(p.day)!.name.toLowerCase()}</option>)}</select>}
        </label>
      )}

      <section className="totals-card">
        <div><span>{shop.lines.some((l) => l.kind === 'parking') ? 'Tickets en parkeren' : 'Tickets'}</span><span><Price v={total} /></span></div>
        <div className="sub"><span>Waarvan servicekosten</span><span><Price v={fees} /></span></div>
        <div className="grand"><span>Totaal</span><span><Price v={total} /></span></div>
        {saved > 0 && <div className="saved"><span>Je bespaart met je passe-partout</span><span><Price v={saved} /></span></div>}
        <p className="no-extra">{billErr ? billErr : live && !bill ? 'Totaal wordt gecontroleerd…' : 'Geen extra kosten bij het betalen.'}</p>
      </section>

      <ul className="usp-quiet" aria-label="Zekerheden">
        {[...usps.slice(0, 2), 'Geen account nodig'].map((u) => <li key={u}><Icon name="check" size={14} /> {u}</li>)}
      </ul>

      <section className="section">
        <h2 className="display h-sm">Vragen?</h2>
        {faq.slice(0, 3).map((f) => <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </section>

      <ActionBar note={<><b>Totaal {euro(total)}</b> · {shop.count} {shop.count === 1 ? 'item' : 'items'}</>}>
        <button type="button" className="btn btn-primary" onClick={() => nav('/gegevens')}>Verder naar bestellen <Icon name="chev" /></button>
      </ActionBar>
    </main>
  );
}

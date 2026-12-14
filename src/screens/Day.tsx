import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { audienceLabel, dayOf, days, euro, event, faq, groups, kidsRules, quotes, usps, vipStack, zoneInfo, type DayKey, type Product, type Zone } from '../data/event';
import { useCatalog } from '../catalog';
import { ThialfMap } from '../components/ThialfMap';
import { ActionBar, Icon, ProtoFooter, Sheet, ShopBar, Stepper } from '../components/ui';
import { Price } from '../components/Price';
import { useShop } from '../state';
import { asset } from '../asset';
import { itemOf, referrer, track } from '../track';
import { addWaitlist, clearLead, getLead, waitlistList } from '../crm';
import { Keuzehulp } from '../components/Keuzehulp';
import { variant } from '../ab';

const minOf = (ps: Product[]) => { const a = ps.filter((p) => !p.soldOut); const v = a.filter((p) => p.audience !== 'kids'); return Math.min(...(v.length ? v : a).map((p) => p.price)); };

const segs: { key: DayKey; top: string; sub: string }[] = [
  ...days.map((d) => ({ key: d.key, top: d.name.slice(0, 2), sub: d.date })),
  { key: 'pp', top: 'Alle', sub: '3 dagen' },
];

export default function Day() {
  const { day } = useParams();
  const nav = useNavigate();
  const shop = useShop();
  const { products, parking, minAdult, ppCompare, status, error, reload, maxPerOrder } = useCatalog();
  const [open, setOpen] = useState<Zone | null>(null);
  const [info, setInfo] = useState<Zone | null>(null);
  const [sheet, setSheet] = useState<'prog' | 'map' | 'faq' | null>(null);
  const [added, setAdded] = useState<Product | null>(null);
  const [wait, setWait] = useState<Zone | null>(null);
  const refs = useRef<Partial<Record<Zone, HTMLElement | null>>>({});
  const { search } = useLocation();
  const viaFriend = referrer();
  const friendZone = new URLSearchParams(search).get('vak') as Zone | null;

  const ofDay = useMemo(() => products.filter((p) => p.day === day), [day, products]);
  const zones = [...new Set(ofDay.map((p) => p.zone))];
  const available = Object.fromEntries(zones.map((z) => [z, ofDay.some((p) => p.zone === z && !p.soldOut)])) as Partial<Record<Zone, boolean>>;

  const ppTip = useMemo(() => {
    if (day === 'pp') return null;
    const picked = shop.lines.filter((l) => l.kind === 'ticket' && l.item.day !== 'pp').map((l) => l.item as Product);
    for (const p of picked) {
      const same = picked.filter((x) => x.zone === p.zone && x.audience === p.audience);
      const pp = products.find((x) => x.day === 'pp' && x.zone === p.zone && x.audience === p.audience);
      if (same.length >= 2 && pp) {
        const n = Math.min(...same.map((x) => shop.qty[x.id]));
        return { pp, same, n, los: same.reduce((s, x) => s + x.price, 0) * n, ppCost: pp.price * n };
      }
    }
    return null;
  }, [shop.lines, shop.qty, day]);

  // Meten: lijst bekeken (per dag). Vriendenlink: het vak van de vriend(in) direct openklappen.
  useEffect(() => {
    if (!day || status !== 'live' && status !== 'mock') return;
    track('view_item_list', { item_list_id: `tickets_${day}`, item_list_name: `Tickets ${day}` });
    if (friendZone && zoneInfo[friendZone]) setOpen(friendZone);
  }, [day, status]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!day) return <DayPicker />;
  if (status === 'loading' || status === 'error') return <CatalogState status={status} error={error} reload={reload} />;
  if (!segs.some((t) => t.key === day)) return <Navigate to="/" replace />;
  const d = day === 'pp' ? null : dayOf(day as DayKey)!;

  const jump = (z: Zone) => {
    setSheet(null);
    setOpen(z);
    setTimeout(() => refs.current[z]?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };

  const change = (p: Product, n: number) => {
    const before = shop.qty[p.id] ?? 0;
    shop.setQty(p.id, n);
    const line = { kind: 'ticket' as const, item: p, qty: Math.abs(n - before) };
    track(n > before ? 'add_to_cart' : 'remove_from_cart', { ecommerce: { currency: 'EUR', value: p.price * Math.abs(n - before), items: [itemOf(line)] } });
    if (before === 0 && n === 1) setAdded(p);
  };
  /** Andere dagen waarop dit vak nog wél te koop is (alternatief bij uitverkocht). */
  const elsewhere = (z: Zone) => days.filter((x) => x.key !== day && products.some((p) => p.day === x.key && p.zone === z && !p.soldOut));

  const suggestions = (p: Product) => {
    const out: { id: string; t: string; s: string; price: number; max: number }[] = [];
    if (p.audience === 'volw') {
      const kid = products.find((x) => x.day === p.day && x.zone === p.zone && x.audience === 'kids' && !x.soldOut);
      if (kid) out.push({ id: kid.id, t: 'Kindticket, zelfde plek', s: '6 t/m 12 jaar', price: kid.price, max: kid.max });
    }
    if (p.day !== 'pp') {
      const park = parking.find((x) => x.day === p.day && !x.soldOut);
      if (park) out.push({ id: park.id, t: `Parkeren ${park.lot}`, s: dayOf(p.day)!.name, price: park.price, max: 4 });
    }
    return out;
  };
  const ppUpgrade = added && added.day !== 'pp' ? ppCompare(added.zone, added.audience) : null;
  const ppSave = ppCompare('noord', 'volw');

  return (
    <main className="screen has-ab">
      <ShopBar back="/" whyKey="day" />

      <header className="ev-head">
        <h1 className="display">{event.name}</h1>
        <p className="ev-meta">
          {event.dates} · Thialf ·{' '}
          <button type="button" className="inline-link" onClick={() => setSheet('prog')}>Programma</button> ·{' '}
          <button type="button" className="inline-link" onClick={() => setSheet('map')}>Plattegrond</button>
        </p>
      </header>

      <div className="seg-days" role="tablist" aria-label="Kies je dag">
        {segs.map((t) => {
          const n = shop.lines.filter((l) => l.kind === 'ticket' && l.item.day === t.key).reduce((s, l) => s + l.qty, 0);
          return (
            <Link key={t.key} to={`/tickets/${t.key}`} replace role="tab" aria-selected={t.key === day} className={t.key === day ? 'on' : ''} onClick={() => setOpen(null)}>
              <b>{t.top}</b><span>{t.sub}</span><small>{minAdult(t.key) != null ? euro(minAdult(t.key)!) : 'uitverkocht'}</small>
              {n > 0 && <i className="dot-n" aria-label={`${n} gekozen`}>{n}</i>}
            </Link>
          );
        })}
      </div>

      <p className="day-line">
        {d ? <>{d.long} · {d.time} · <button type="button" className="inline-link" onClick={() => setSheet('prog')}>{d.races.length} afstanden</button></>
          : <>Vrijdag, zaterdag én zondag{ppSave ? <> · <b className="save">bespaar tot {euro(ppSave.save)}</b></> : null}</>}
      </p>

      {d && d.riders.length > 0 && <p className="riders"><b>Op het ijs:</b> {d.riders.join(', ')} <span className="muted">· deelnemerslijst volgt</span></p>}

      {viaFriend && (
        <aside className="friend">
          <Icon name="users" size={18} />
          <span><b>Je bent uitgenodigd.</b> Kies dezelfde dag en plek als je vriend(in), dan staan jullie samen.</span>
        </aside>
      )}

      <p className="price-note">Prijzen per persoon, inclusief servicekosten. Kinderen t/m 5 jaar gratis.</p>

      <div className="day-grid">
      <div className="day-col">
      <div className="zone-list">
        {[...groups.map((g) => ({ ...g, zs: zones.filter((z) => zoneInfo[z].group === g.key && !ofDay.filter((p) => p.zone === z).every((p) => p.soldOut)) })), { key: 'uitverkocht' as const, label: 'Uitverkocht op deze dag', hint: '', zs: zones.filter((z) => ofDay.filter((p) => p.zone === z).every((p) => p.soldOut)) }].filter((g) => g.zs.length).map((g) => (
          <section key={g.key} aria-label={g.label} className={g.key === 'uitverkocht' ? 'out-group' : ''}>
            <h2 className="list-h">{g.label}{g.key === 'uitverkocht' && <small> · tik voor alternatief of wachtlijst</small>}</h2>
            {g.zs.map((z) => {
              const ps = ofDay.filter((p) => p.zone === z);
              const allOut = ps.every((p) => p.soldOut);
              const zi = zoneInfo[z];
              const isOpen = open === z;
              const inCart = ps.reduce((s, p) => s + (shop.qty[p.id] ?? 0), 0);
              return (
                <article key={z} ref={(el) => { refs.current[z] = el; }} className={`zrow ${isOpen ? 'open' : ''} ${allOut ? 'out' : ''}`}>
                  <button type="button" className="zrow-head" aria-expanded={allOut ? undefined : isOpen} onClick={() => (allOut ? setWait(z) : setOpen(isOpen ? null : z))}>
                    <span className="zrow-map"><ThialfMap compact selected={z} label={`Ligging ${zi.title}`} /></span>
                    <span className="zrow-txt">
                      <b>{zi.title}{zi.popular && !allOut && <em className="pop-lbl">{zi.popular}</em>}</b>
                      <small>{allOut ? 'Uitverkocht op deze dag' : zi.short}</small>
                    </span>
                    <span className="zrow-price">
                      {allOut ? <small className="wl-lbl">Wachtlijst</small> : <><small>vanaf</small><Price v={minOf(ps)} /></>}
                    </span>
                    {inCart > 0 && <i className="dot-n" aria-label={`${inCart} in je mandje`}>{inCart}</i>}
                    <span className="chev" aria-hidden><Icon name="chev" size={18} /></span>
                  </button>
                  {isOpen && (
                    <div className="zrow-body">
                      {ps.map((p) => {
                        const cmp = p.day === 'pp' ? ppCompare(p.zone, p.audience) : null;
                        return (
                          <div key={p.id} className={`aud ${p.soldOut ? 'sold' : ''}`}>
                            <span className="aud-l">
                              <span>{audienceLabel[p.audience]}</span>
                              <b>{cmp && <s className="was">{euro(cmp.los)}</s>} <Price v={p.price} /></b>
                            </span>
                            {p.soldOut ? <button type="button" className="sold-lbl link" onClick={() => setWait(z)}>Uitverkocht · wachtlijst</button>
                              : <Stepper value={shop.qty[p.id] ?? 0} max={Math.min(p.max, maxPerOrder)} onChange={(n) => change(p, n)} label={`${zi.title}, ${audienceLabel[p.audience]}`} />}
                          </div>
                        );
                      })}
                      <div className="view-ph" aria-label="Zicht vanaf je plek">
                        {zi.view ? <img src={asset(zi.view)} alt={`Zicht vanaf ${zi.title}`} /> : <><Icon name="eye" size={16} /><span>Zicht vanaf je plek · <i>[360°-beeld volgt]</i></span></>}
                      </div>
                      {(zi.proof || zi.quote) && (
                        <div className="proof">
                          {zi.proof && <span className="proof-n"><Icon name="users" size={14} /> {zi.proof}</span>}
                          {zi.quote && quotes[zi.quote] && <q>{quotes[zi.quote].q} <i>— {quotes[zi.quote].who}</i></q>}
                        </div>
                      )}
                      <div className="zrow-foot">
                        <span>{zi.place}{zi.vakken ? ` · ${zi.vakken}` : ''}{ps.some((p) => p.limited) ? ' · beperkt beschikbaar' : ''}</span>
                        {(z === 'vip' || ps.some((p) => p.audience === 'kids')) && (
                          <button type="button" className="inline-link" onClick={() => setInfo(z)}>{z === 'vip' ? 'Wat zit erin?' : 'Leeftijden'}</button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        ))}
      </div>

      {ppTip && (
        <aside className="tip">
          <p><b>{ppTip.ppCost < ppTip.los ? `Bespaar ${euro(ppTip.los - ppTip.ppCost)}` : `Voor ${euro(ppTip.ppCost - ppTip.los)} meer alle 3 de dagen`}</b> met een passe-partout voor {zoneInfo[ppTip.pp.zone].title}.</p>
          <button type="button" className="inline-link" onClick={() => {
            ppTip.same.forEach((x) => shop.setQty(x.id, (shop.qty[x.id] ?? 0) - ppTip.n));
            shop.setQty(ppTip.pp.id, (shop.qty[ppTip.pp.id] ?? 0) + ppTip.n);
          }}>Omzetten</button>
        </aside>
      )}
      </div>
      <aside className="day-aside" aria-label="Plattegrond en je mandje">
        <div className="map-card"><ThialfMap available={available} selected={open} onSelect={jump} label="Tik op een vak om het te kiezen" /></div>
        <p className="map-hint">Klik op een vak om het te kiezen. Oost is de finishzijde.</p>
        <div className="aside-cart">
          <h2 className="list-h">Je mandje</h2>
          {shop.lines.length === 0 ? <p className="small muted">Nog leeg. Kies een vak en klik op +.</p> : (
            <ul>
              {shop.lines.map((l) => (
                <li key={l.item.id}><span>{l.qty}× {l.kind === 'ticket' ? `${zoneInfo[l.item.zone].title} · ${l.item.day === 'pp' ? 'alle dagen' : dayOf(l.item.day)!.name.toLowerCase()}` : `Parkeren ${l.item.lot}`}</span><b><Price v={l.item.price * l.qty} /></b></li>
              ))}
            </ul>
          )}
          <div className="aside-total"><span>Totaal</span><b><Price v={shop.total} /></b></div>
          <button type="button" className="btn btn-primary" disabled={!shop.ticketCount} onClick={() => nav('/parkeren')}>{shop.ticketCount ? <>Verder <Icon name="chev" /></> : 'Kies je plek'}</button>
        </div>
      </aside>
      </div>

      <ul className="usp-quiet" aria-label="Zekerheden">
        {usps.slice(0, 2).map((u) => <li key={u}><Icon name="check" size={14} /> {u}</li>)}
        <li><Icon name="info" size={14} /> <button type="button" className="inline-link" onClick={() => setSheet('faq')}>Veelgestelde vragen</button></li>
      </ul>

      <figure className="quote-quiet">
        <blockquote>{quotes.zitten.q}</blockquote>
        <figcaption>{quotes.zitten.who} · magievanschaatsen.nl</figcaption>
      </figure>

      <ProtoFooter />

      <ActionBar note={shop.ticketCount ? <><b>{shop.ticketCount} {shop.ticketCount === 1 ? 'ticket' : 'tickets'}</b> · {euro(shop.total)}</> : undefined}>
        <button type="button" className="btn btn-primary" disabled={!shop.ticketCount} onClick={() => nav('/parkeren')}>
          {shop.ticketCount ? <>Verder <Icon name="chev" /></> : 'Kies je plek'}
        </button>
      </ActionBar>

      {added && (
        <Sheet title="In je mandje" onClose={() => setAdded(null)}>
          <div className="added-item">
            <span className="ok-dot"><Icon name="check" size={18} /></span>
            <span><b>{zoneInfo[added.zone].title}</b><small>{added.day === 'pp' ? 'Alle 3 dagen' : dayOf(added.day)!.long} · {audienceLabel[added.audience]}</small></span>
            <b className="num"><Price v={added.price} /></b>
          </div>
          {ppUpgrade && (
            <p className="upgrade">Kom je vaker? Alle 3 dagen voor <b><Price v={ppUpgrade.pp} /></b> <s>{euro(ppUpgrade.los)}</s>. <Link to="/tickets/pp" replace className="inline-link" onClick={() => { setAdded(null); setOpen(null); }}>Bekijk</Link></p>
          )}
          {suggestions(added).length > 0 && (
            <>
              <h3 className="list-h">Handig erbij</h3>
              {suggestions(added).map((s) => (
                <div key={s.id} className="aud">
                  <span className="aud-l"><span>{s.t} · {s.s}</span><b><Price v={s.price} /></b></span>
                  <Stepper value={shop.qty[s.id] ?? 0} max={s.max} onChange={(n) => shop.setQty(s.id, n)} label={s.t} />
                </div>
              ))}
            </>
          )}
          <div className="sheet-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setAdded(null)}>Verder kiezen</button>
            <button type="button" className="btn btn-primary" onClick={() => { setAdded(null); nav('/winkelmand'); }}>Naar mandje</button>
          </div>
        </Sheet>
      )}

      {wait && <WaitlistSheet zone={wait} day={day as DayKey} alternatives={elsewhere(wait)} onClose={() => setWait(null)} />}

      {sheet === 'prog' && (
        <Sheet title="Programma" eyebrow="Onder voorbehoud" onClose={() => setSheet(null)}>
          {days.map((x) => (
            <section key={x.key} className="prog-day">
              <h3><span>{x.long}</span><small>{x.time}</small></h3>
              <ol className="race-list">{x.races.map((r) => <li key={r}>{r}</li>)}</ol>
            </section>
          ))}
          <p className="small muted">{event.doorsNote}</p>
        </Sheet>
      )}

      {sheet === 'map' && (
        <Sheet title="Plattegrond Thialf" eyebrow={d ? d.long : 'Alle 3 dagen'} onClose={() => setSheet(null)}>
          <div className="map-card"><ThialfMap available={available} selected={null} onSelect={jump} label="Tik op een vak om het te kiezen" /></div>
          <p className="map-hint">Tik op een vak om het te kiezen. Oost is de finishzijde.</p>
        </Sheet>
      )}

      {sheet === 'faq' && (
        <Sheet title="Veelgestelde vragen" onClose={() => setSheet(null)}>
          {faq.map((f) => <details key={f.q} className="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </Sheet>
      )}

      {info && (
        <Sheet title={info === 'vip' ? 'VIP-arrangement' : 'Kind of volwassene?'} eyebrow={zoneInfo[info].title} onClose={() => setInfo(null)}>
          {info === 'vip' ? (
            <>
              <ul className="stack">{vipStack.map((v) => <li key={v.t}><Icon name="check" size={16} /><span><b>{v.t}</b><small>{v.s}</small></span></li>)}</ul>
              <p className="small muted">Btw op food &amp; beverage is mogelijk niet aftrekbaar (art. 15 lid 5 Wet OB 1968).</p>
            </>
          ) : (
            <ul className="stack">{kidsRules.map((r) => <li key={r}><Icon name="users" size={16} /><span>{r}</span></li>)}</ul>
          )}
        </Sheet>
      )}
    </main>
  );
}

/** Stap 1: eerst de dag kiezen (zoals in de huidige shop), pas daarna de plekken. */
function DayPicker() {
  const shop = useShop();
  const nav = useNavigate();
  const { minAdult, ppCompare, status, error, reload } = useCatalog();
  const [prog, setProg] = useState(false);
  const [help, setHelp] = useState(false);
  // A/B: startscherm 'dag' (dagtegels eerst) of 'keuzehulp' (knop "Help me kiezen" prominent in de hero)
  const [startVariant] = useState(() => variant('start'));
  // "Je mandje staat nog klaar": in het echt komt de koper via de herinneringsmail van Brevo terug; hier herkennen we het opgeslagen mandje.
  const [lead, setLead] = useState(() => { const l = getLead(); return l && Object.keys(l.qty).length && !shop.count ? l : null; });
  if (status === 'loading' || status === 'error') return <CatalogState status={status} error={error} reload={reload} />;
  const ppSave = ppCompare('noord', 'volw');
  const restoreLead = () => { if (!lead) return; Object.entries(lead.qty).forEach(([id, n]) => shop.setQty(id, n)); track('cart_restored', { source: 'reminder' }); setLead(null); nav('/winkelmand'); };
  const count = (k: DayKey) => shop.lines.filter((l) => l.kind === 'ticket' && l.item.day === k).reduce((s, l) => s + l.qty, 0);
  return (
    <main className={`screen ${shop.ticketCount ? 'has-ab' : ''}`}>
      <ShopBar whyKey="day" />
      <section className="pick-hero">
        <picture>
          <source media="(min-width: 900px)" srcSet={asset('img/hero-entree-wide.jpg')} />
          <img src={asset('img/hero-entree.jpg')} alt="Schaatser in de baanring, het beeld van de entree van Thialf" />
        </picture>
        {event.heroVideo && <video className="ph-video" src={event.heroVideo} autoPlay muted loop playsInline aria-hidden />}
        <div className="ph-body">
          <span className="ph-tag display" aria-hidden>Beleef de magie <i>van schaatsen</i></span>
          <span className="eyebrow">{event.dates} · Thialf, Heerenveen</span>
          <h1 className="display">{event.name}</h1>
          <p>{event.stakes}</p>
          {startVariant === 'keuzehulp' && <button type="button" className="btn btn-primary sm kh-cta" onClick={() => { track('keuzehulp_open', { from: 'hero' }); setHelp(true); }}>Help me kiezen <Icon name="chev" size={16} /></button>}
        </div>
      </section>

      {lead && (
        <aside className="friend lead">
          <Icon name="cart" size={18} />
          <span><b>Welkom terug{lead.first ? `, ${lead.first}` : ''}.</b> Je mandje van {new Date(lead.at).toLocaleDateString('nl-NL', { weekday: 'long' })} staat nog klaar ({(() => { const n = Object.values(lead.qty).reduce((a, b) => a + b, 0); return `${n} ${n === 1 ? 'item' : 'items'}`; })()}).</span>
          <span className="lead-btns"><button type="button" className="btn btn-primary sm" onClick={restoreLead}>Terugzetten</button><button type="button" className="inline-link" onClick={() => { clearLead(); setLead(null); }}>Nee</button></span>
        </aside>
      )}

      <h2 className="pick-h">Welke dag kom je?</h2>
      <div className="pick-list">
        {days.map((x) => (
          <Link key={x.key} to={`/tickets/${x.key}`} className={`pick ${x.recommended ? 'rec' : ''}`} onClick={() => track('select_item', { item_list_id: 'dagen', day: x.key })}>
            {x.recommended && <span className="rec-lbl">{x.recommended}</span>}
            <span className="pick-date"><b>{x.date.split(' ')[0]}</b><i>{x.date.split(' ')[1]}</i></span>
            <span className="pick-txt"><b>{x.name}</b><small className="tag">{x.tagline}</small><small>{x.time} · {x.races.length} afstanden</small><Avail day={x.key} /></span>
            <span className="zrow-price">{minAdult(x.key) != null ? <><small>vanaf</small><Price v={minAdult(x.key)!} /></> : <small>uitverkocht</small>}</span>
            {count(x.key) > 0 && <i className="dot-n">{count(x.key)}</i>}
            <span className="chev" aria-hidden><Icon name="chev" size={18} /></span>
          </Link>
        ))}
        <Link to="/tickets/pp" className="pick pp" onClick={() => track('select_item', { item_list_id: 'dagen', day: 'pp' })}>
          <span className="pick-date pp"><b>3</b><i>dagen</i></span>
          <span className="pick-txt"><b>Alle 3 dagen</b><small className="tag">Het hele toernooi · alle 16 onderdelen</small><small>Passe-partout{ppSave ? ` · bespaar tot ${euro(ppSave.save)}` : ''}</small><Avail day="pp" /></span>
          <span className="zrow-price">{minAdult('pp') != null ? <><small>vanaf</small><Price v={minAdult('pp')!} /></> : <small>uitverkocht</small>}</span>
          {count('pp') > 0 && <i className="dot-n">{count('pp')}</i>}
          <span className="chev" aria-hidden><Icon name="chev" size={18} /></span>
        </Link>
      </div>

      <p className="price-note">Prijzen per persoon, inclusief servicekosten. Kinderen t/m 5 jaar gratis. <button type="button" className="inline-link" onClick={() => setProg(true)}>Bekijk het programma</button></p>
      {startVariant === 'dag' && <p className="price-note">Weet je nog niet welk vak? <button type="button" className="inline-link" onClick={() => { track('keuzehulp_open', { from: 'link' }); setHelp(true); }}>Help me kiezen</button></p>}
      {help && <Keuzehulp onClose={() => setHelp(false)} />}

      <ul className="usp-quiet" aria-label="Zekerheden">
        {usps.slice(0, 2).map((u) => <li key={u}><Icon name="check" size={14} /> {u}</li>)}
      </ul>

      <ProtoFooter />

      {shop.ticketCount > 0 && (
        <ActionBar note={<><b>{shop.ticketCount} {shop.ticketCount === 1 ? 'ticket' : 'tickets'}</b> · {euro(shop.total)}</>}>
          <button type="button" className="btn btn-primary" onClick={() => nav('/parkeren')}>Verder <Icon name="chev" /></button>
        </ActionBar>
      )}

      {prog && (
        <Sheet title="Programma" eyebrow="Onder voorbehoud" onClose={() => setProg(false)}>
          {days.map((x) => (
            <section key={x.key} className="prog-day">
              <h3><span>{x.long}</span><small>{x.time}</small></h3>
              <ol className="race-list">{x.races.map((r) => <li key={r}>{r}</li>)}</ol>
              <Link to={`/tickets/${x.key}`} className="inline-link">Kies {x.name.toLowerCase()}</Link>
            </section>
          ))}
          <p className="small muted">{event.doorsNote}</p>
        </Sheet>
      )}
    </main>
  );
}

/** Beschikbaarheid vóór de klik: per type plek een bolletje (groen = te koop, oranje = beperkt, doorgestreept = uitverkocht). */
function Avail({ day }: { day: DayKey }) {
  const { products } = useCatalog();
  const ps = products.filter((p) => p.day === day);
  if (!ps.length) return null;
  const types: [string, Zone[]][] = [['Staan', ['noord', 'zuid']], ['Zitten', ['west', 'oost']], ['VIP', ['vip']], ['Mindervalide', ['mv']]];
  return (
    <span className="avail" aria-label="Beschikbaarheid per type plek">
      {types.map(([l, zs]) => {
        const q = ps.filter((p) => zs.includes(p.zone));
        if (!q.length) return null;
        const st = q.every((p) => p.soldOut) ? 'out' : q.some((p) => p.limited) ? 'low' : 'ok';
        return <i key={l} className={`av ${st}`}><b /> {l}</i>;
      })}
    </span>
  );
}

/** Uitverkocht: alternatief tonen én wachtlijst (naam + e-mail → Brevo-lijst per dag/vak). */
function WaitlistSheet({ zone, day, alternatives, onClose }: { zone: Zone; day: DayKey; alternatives: { key: DayKey; name: string }[]; onClose: () => void }) {
  const [f, setF] = useState({ first: '', email: '' });
  const [done, setDone] = useState(false);
  const [tried, setTried] = useState(false);
  const zi = zoneInfo[zone];
  const okMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email);
  const submit = (e: FormEvent) => {
    e.preventDefault(); setTried(true);
    if (!f.first.trim() || !okMail) return;
    addWaitlist({ first: f.first.trim(), email: f.email.trim(), day, zone });
    track('waitlist_signup', { day, zone, list: waitlistList(day, zone) });
    setDone(true);
  };
  return (
    <Sheet title={done ? 'Je staat op de wachtlijst' : 'Uitverkocht op deze dag'} eyebrow={`${zi.title} · ${dayLabelShort(day)}`} onClose={onClose}>
      {done ? (
        <>
          <p className="friend"><Icon name="check" size={18} /><span>Komt er plek vrij in de {zi.title} op {dayLabelShort(day)}, dan krijg je als eerste een mail op <b>{f.email}</b>. Geen plek: geen mail.</span></p>
          {alternatives.length > 0 && <p className="small muted">Wil je zeker zijn van een plek? {alternatives.map((a) => <Link key={a.key} to={`/tickets/${a.key}`} replace className="inline-link" onClick={onClose}>{a.name}</Link>).reduce<ReactNode[]>((acc, el, i) => (i ? [...acc, ' of ', el] : [el]), [])} is nog beschikbaar.</p>}
          <div className="sheet-actions"><button type="button" className="btn btn-primary" onClick={onClose}>Sluiten</button></div>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="form tight">
          {alternatives.length > 0 && (
            <div className="alt">
              <b>Nog wel plek in de {zi.title}:</b>
              <div className="alt-btns">{alternatives.map((a) => <Link key={a.key} to={`/tickets/${a.key}`} replace className="btn btn-secondary sm" onClick={onClose}>{a.name}</Link>)}</div>
            </div>
          )}
          <p className="small">Of zet je op de wachtlijst voor {dayLabelShort(day)}. Komt er een plek vrij (annulering of extra vak), dan mailen we je als eerste. Dat is het enige waarvoor we je adres gebruiken.</p>
          <div className="grid-2">
            <label>Voornaam<input autoComplete="given-name" value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} aria-invalid={tried && !f.first.trim()} />{tried && !f.first.trim() && <span className="field-err">Vul je voornaam in.</span>}</label>
            <label>E-mailadres<input type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={tried && !okMail} />{tried && !okMail && <span className="field-err">Vul een geldig e-mailadres in.</span>}</label>
          </div>
          <div className="sheet-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Sluiten</button><button type="submit" className="btn btn-primary"><Icon name="bell" size={16} /> Zet me op de wachtlijst</button></div>
        </form>
      )}
    </Sheet>
  );
}
const dayLabelShort = (k: DayKey) => (k === 'pp' ? 'alle 3 dagen' : dayOf(k)!.name.toLowerCase());

/** Laad- en foutweergave voor de live catalogus. */
function CatalogState({ status, error, reload }: { status: 'loading' | 'error'; error: string | null; reload: () => void }) {
  return (
    <main className="screen">
      <ShopBar />
      <section className="empty">
        {status === 'loading' ? (
          <>
            <div className="skeleton" style={{ width: '100%', height: 120 }} />
            <p className="muted">Tickets en prijzen ophalen…</p>
          </>
        ) : (
          <>
            <Icon name="info" size={40} />
            <h1 className="display">Even geen verbinding</h1>
            <p className="muted">{error}</p>
            <button type="button" className="btn btn-primary" onClick={reload}>Opnieuw proberen</button>
            <a className="link-btn center" href="https://tickets.schaatsen.nl/7ea4c49ff00f41d3acc549e0fdab376f/tickets" target="_blank" rel="noreferrer">Of koop via de standaard ticketshop</a>
          </>
        )}
      </section>
    </main>
  );
}

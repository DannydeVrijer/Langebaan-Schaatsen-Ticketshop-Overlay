import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { audienceLabel, days, dayOf, euro, event, zoneInfo, type Day, type Zone } from '../data/event';
import { Chevrons, Icon, MailPreview, ProtoFooter, Sheet, ShopBar, TrackRing } from '../components/ui';
import { track } from '../track';
import { getProfile, saveProfile, type Profile } from '../crm';
import type { Order } from '../state';
import { Price } from '../components/Price';
import { useShop } from '../state';
import { useCatalog } from '../catalog';
import { forgetOrder, friendly, getOrder, recallOrder, retryPayment, type ApiOrder } from '../api/paylogic';

const APP_URL = 'https://dannydevrijer.github.io/Langebaan-Schaats-App/';

function Confetti() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 3200); return () => clearTimeout(t); }, []);
  if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const colors = ['#FFFFFF', '#A8CFFD', '#2B4F85', '#FF8A3D'];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 40 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: colors[i % 4], animationDelay: `${(i % 10) * 0.08}s`, animationDuration: `${1.8 + (i % 5) * 0.3}s` }} />
      ))}
    </div>
  );
}

export default function Thanks() {
  const { live } = useCatalog();
  if (live) return <LiveThanks />;
  return <MockThanks />;
}

/**
 * Live: de koper komt terug van de betaalpagina van Paylogic. De pagina is dan opnieuw geladen,
 * dus het mandje is weg; we halen de order op met de uid die we vóór het vertrek bewaarden.
 */
function LiveThanks() {
  const { clear } = useShop();
  const [uid] = useState(() => recallOrder());
  const [o, setO] = useState<ApiOrder | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    getOrder(uid).then((x) => { if (alive) { setO(x); if (x.status === 'completed') { clear(); forgetOrder(); } } }).catch((e) => alive && setErr(friendly(e)));
    return () => { alive = false; };
  }, [uid, tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = async () => {
    if (!o?._links['shop:repayment']) return;
    setBusy(true);
    try { const r = await retryPayment(o._links['shop:repayment'].href); window.location.assign(r.checkout_url); }
    catch (e) { setErr(friendly(e)); setBusy(false); }
  };

  if (!uid) return <Navigate to="/" replace />;
  if (err) return <main className="screen"><ShopBar /><section className="empty"><Icon name="info" size={40} /><h1 className="display">Even geen verbinding</h1><p className="muted">{err}</p><button type="button" className="btn btn-primary" onClick={() => { setErr(null); setTick((t) => t + 1); }}>Opnieuw proberen</button></section></main>;
  if (!o) return <main className="screen"><ShopBar /><section className="empty"><div className="skeleton" style={{ width: '100%', height: 120 }} /><p className="muted">Je betaling controleren…</p></section></main>;

  if (o.status !== 'completed') {
    const canRetry = Boolean(o._links['shop:repayment']);
    return (
      <main className="screen">
        <ShopBar />
        <section className="empty">
          <Icon name="clock" size={40} />
          <h1 className="display">{o.status === 'canceled' ? 'Betaling niet gelukt' : 'Betaling nog niet bevestigd'}</h1>
          <p className="muted">{o.status === 'canceled' ? 'Je bestelling is geannuleerd. Er is niets afgeschreven.' : 'Soms duurt de bevestiging van de bank even. Vernieuw zo meteen, of probeer opnieuw te betalen.'}</p>
          {canRetry && <button type="button" className="btn btn-primary" disabled={busy} onClick={retry}>{busy ? 'Even geduld…' : 'Opnieuw betalen'}</button>}
          {o.status === 'pending' && <button type="button" className="link-btn center" onClick={() => setTick((t) => t + 1)}>Status vernieuwen</button>}
          <Link to="/" className="link-btn center" onClick={forgetOrder}>Opnieuw beginnen</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="screen">
      <Confetti />
      <ShopBar whyKey="thanks" />
      <section className="done-hero">
        <TrackRing className="ring" />
        <Chevrons className="chev" />
        <span className="eyebrow">Bestelling {o.reference ?? o.uid}</span>
        <h1 className="display">Je bent erbij!</h1>
        <p>Je e-tickets staan in je mail. Toon ze op je telefoon bij de ingang.</p>
      </section>
      <section className="totals-card">
        <div className="grand"><span>Betaald</span><span><Price v={Number(o.grand_total.amount)} /></span></div>
      </section>
      <section className="section">
        <h2 className="display h-sm">Wat nu?</h2>
        <div className="next-list">
          {o._links['shop:etickets'] && <a href={o._links['shop:etickets'].href} target="_blank" rel="noreferrer" className="next"><Icon name="ticket" /><span><b>Download je e-tickets</b><small>Ook per mail verstuurd.</small></span></a>}
          <a href={APP_URL} target="_blank" rel="noreferrer" className="next"><Icon name="pin" /><span><b>Open de schaatsapp</b><small>Programma, favoriete schaatsers en route op de dag zelf.</small></span></a>
        </div>
        <p className="note"><Icon name="info" size={15} /> {event.doorsNote}</p>
      </section>
      <Link to="/" className="btn btn-secondary" style={{ marginTop: 8 }}>Terug naar het begin</Link>
    </main>
  );
}

function MockThanks() {
  const { order: o, setQty } = useShop();
  const [offer, setOffer] = useState<'open' | 'nee' | 'ja'>('open');
  const [copied, setCopied] = useState(false);
  if (!o) return <Navigate to="/" replace />;

  const tickets = o.lines.filter((l) => l.kind === 'ticket');
  const hasPark = o.lines.some((l) => l.kind === 'parking');
  const visitDays = new Set(tickets.flatMap((l) => (l.item.day === 'pp' ? ['vr', 'za', 'zo'] : [l.item.day])));
  const firstDay = days.find((d) => visitDays.has(d.key));
  // Bewegwijzering in Thialf gebruikt dezelfde namen als de shop (Ireen Wüst bocht, Tribune West, …)
  const wayfind = [...new Set(tickets.map((l) => zoneInfo[l.item.zone].title))].join('" en "');

  // Eén vervolgaanbod: parkeren als dat ontbreekt
  const upsell = !hasPark && firstDay ? { t: `Toch met de auto naar Thialf op ${firstDay.name.toLowerCase()}?`, s: 'Een parkeerticket kost 10,-. Je kunt hem nu nog toevoegen.' } : null;

  // Vriendenlink: dezelfde dag en hetzelfde vak staan al klaar, en de meting weet via ?ref= wie de uitnodiging stuurde.
  const firstZone = (tickets[0]?.item as { zone?: Zone } | undefined)?.zone;
  const refLink = `${location.origin}${location.pathname}#/tickets/${firstDay?.key ?? 'za'}${firstZone ? `?vak=${firstZone}&` : '?'}ref=${o.id}&utm_source=whatsapp&utm_medium=share&utm_campaign=vriendenlink`;
  const shareText = event.shareText(firstDay ? firstDay.name.toLowerCase() : 'dit weekend', firstZone ? zoneInfo[firstZone].title : 'Thialf', refLink);
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const share = async () => {
    track('share', { method: 'clipboard', content_type: 'vriendenlink', item_id: o.id });
    try { await navigator.clipboard.writeText(shareText); setCopied(true); } catch { setCopied(false); }
  };

  const ics = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `DTSTART;VALUE=DATE:${event.calStart}`, `DTEND;VALUE=DATE:${event.calEnd}`, `SUMMARY:${event.name}`, 'LOCATION:Thialf, Heerenveen', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));

  return (
    <main className="screen">
      <Confetti />
      <ShopBar whyKey="thanks" />
      <section className="done-hero">
        <TrackRing className="ring" />
        <Chevrons className="chev" />
        <span className="eyebrow">Bestelling {o.id}</span>
        <h1 className="display">Je bent erbij, {o.firstName}!</h1>
        <p>Je tickets staan in je mail op <b>{o.email}</b>. Toon ze op je telefoon bij de ingang.</p>
      </section>

      <section className="totals-card">
        {o.lines.map((l) => (
          <div key={l.item.id}>
            <span>{l.qty}× {l.kind === 'ticket' ? `${zoneInfo[l.item.zone].title} · ${l.item.day === 'pp' ? 'alle dagen' : dayOf(l.item.day)!.name.toLowerCase()}` : `Parkeren ${l.item.lot} · ${dayOf(l.item.day)!.name.toLowerCase()}`}{l.kind === 'ticket' && l.item.audience !== 'volw' ? ` (${audienceLabel[l.item.audience].split(' (')[0].toLowerCase()})` : ''}</span>
            <span><Price v={l.item.price * l.qty} /></span>
          </div>
        ))}
        {o.protection && <div><span>Annuleringsbescherming</span><span>{euro(2)}</span></div>}
        <div className="grand"><span>Betaald met {o.method}</span><span><Price v={o.total} /></span></div>
      </section>

      {upsell && offer === 'open' && (
        <aside className="offer">
          <strong>{upsell.t}</strong>
          <p>{upsell.s}</p>
          <div className="offer-btns">
            <button type="button" className="btn btn-primary sm" onClick={() => { const p = `park-${firstDay!.key}-P5`; setQty(p, 1); setOffer('ja'); }}>Ja, voeg toe</button>
            <button type="button" className="btn btn-ghost sm" onClick={() => setOffer('nee')}>Nee, bedankt</button>
          </div>
        </aside>
      )}
      {offer === 'ja' && <p className="note ok"><Icon name="check" size={15} /> Parkeerticket P5 staat in een nieuw mandje. <Link to="/winkelmand"><u>Afrekenen</u></Link></p>}

      <section className="video-ph" aria-label="Bedankvideo">
        {event.thanksVideo ? <video src={event.thanksVideo} controls playsInline preload="metadata" /> : <><span className="play"><Icon name="play" size={22} /></span><span><b>Bedankje van het ijs</b><small>[20 sec video: wie spreekt hem in? – teamsessie]</small></span></>}
      </section>

      <section className="section">
        <h2 className="display h-sm">Wat nu?</h2>
        <div className="next-list">
          <a href={ics} download="wckt-2026.ics" className="next"><Icon name="cal" /><span><b>Zet in je agenda</b><small>{firstDay ? `${firstDay.long} · ${firstDay.time}` : event.dates}</small></span></a>
          <a href={waHref} target="_blank" rel="noreferrer" className="next wa" onClick={() => track('share', { method: 'whatsapp', content_type: 'vriendenlink', item_id: o.id })}><Icon name="wa" /><span><b>Neem iemand mee</b><small>Stuur je vriendenlink via WhatsApp: zij kiezen dezelfde dag en plek, dan staan jullie samen.</small></span></a>
          <button type="button" className="next" onClick={share}><Icon name="share" /><span><b>{copied ? 'Link gekopieerd' : 'Of kopieer de link'}</b><small>{copied ? 'Plak hem in je groepsapp.' : 'Voor Signal, mail of je groepsapp.'}</small></span></button>
          <a href={APP_URL} target="_blank" rel="noreferrer" className="next"><Icon name="pin" /><span><b>Open de schaatsapp</b><small>Programma, favoriete schaatsers en route op de dag zelf.</small></span></a>
        </div>
        <p className="note"><Icon name="info" size={15} /> {event.doorsNote}{wayfind ? ` In Thialf volg je de borden "${wayfind}".` : ''}</p>
      </section>

      <section className="section">
        <h2 className="display h-sm">Zo ziet jouw {firstDay ? firstDay.name.toLowerCase() : 'dag'} eruit</h2>
        <ol className="daytl">
          {(firstDay ?? days[0]).timeline.map(([t, w]) => <li key={t}><span className="tl-when">{t}</span><span>{w}</span></li>)}
        </ol>
        <p className="small muted">Tijden onder voorbehoud; de dag ervoor krijg je ze definitief per mail. Kom je met de trein? <a href={event.nsUrl} target="_blank" rel="noreferrer" className="inline-link" onClick={() => track('travel_link', { method: 'ns' })}>Plan je reis naar Heerenveen</a>; vanaf het station is het 20 minuten lopen of een pendelbus. [check]</p>
      </section>

      <section className="section">
        <h2 className="display h-sm">Je tickets</h2>
        <div className="next-list">
          <button type="button" className="next" onClick={() => track('wallet_add', { wallet: 'auto' })}><Icon name="ticket" /><span><b>Bewaar in Apple Wallet of Google Wallet</b><small>Dan staat je ticket klaar op het vergrendelscherm. [Paylogic: wallet-pass beschikbaar?]</small></span></button>
          {tickets.length > 0 && tickets.reduce((n, l) => n + l.qty, 0) > 1 && (
            <button type="button" className="next" onClick={() => track('ticket_forward_open', {})}><Icon name="users" /><span><b>Stuur elk ticket naar de juiste persoon</b><small>Iedereen krijgt zijn eigen ticket in de mail of WhatsApp; handig bij groepen en cadeaus. [per-persoon doorsturen: Paylogic-personalisatie]</small></span></button>
          )}
        </div>
      </section>

      <ProfileAsk order={o} />

      <MailTimeline order={o} day={firstDay ?? days[0]} pp={tickets.some((l) => l.item.day === 'pp')} />

      <section className="again">
        <TrackRing className="ring" />
        <span className="display again-t">Tot ziens!</span>
        <p><b>Zien we jou bij het volgende toernooi?</b> {event.nextEvents.map((n) => `${n.name} (${n.dates})`).join(' en ')} staan al in de verkoop; als bezoeker van dit toernooi hoor je het 48 uur eerder als er iets opent.</p>
        <a href="https://schaatsen.nl/tickets" target="_blank" rel="noreferrer" className="btn btn-secondary sm">Bekijk de schaatskalender</a>
      </section>

      <ProtoFooter text="Fictief voorbeeld. Er is niets besteld of betaald." />
      <Link to="/" className="btn btn-secondary" style={{ marginTop: 8 }}>Terug naar het begin</Link>
    </main>
  );
}

/**
 * Ná de koop, optioneel: de vragen die eerst verplicht in de checkout stonden (geboortedatum, geslacht, postcode).
 * Nu met reden, 20 seconden, en direct iets terug (personalisatie van de mails hieronder). Gaat naar Brevo-attributen.
 */
function ProfileAsk({ order: o }: { order: Order }) {
  const [p, setP] = useState<Profile>(() => getProfile() ?? {});
  const [done, setDone] = useState(() => Boolean(getProfile()));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    saveProfile(p);
    track('profile_completed', { fields: Object.keys(p).filter((k) => p[k as keyof Profile]) });
    setDone(true);
  };
  const seg = <K extends keyof Profile>(k: K, opts: [Profile[K] & string, string][]) => (
    <div className="seg" role="radiogroup">
      {opts.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={p[k] === v} className={p[k] === v ? 'on' : ''} onClick={() => setP({ ...p, [k]: v })}>{l}</button>)}
    </div>
  );
  if (done) {
    const tip = p.visits === 'eerste' ? 'Eerste keer in Thialf? Dan krijg je een week vooraf een korte "zo werkt een schaatsdag"-mail.'
      : p.with === 'gezin' ? 'Met het gezin? Je krijgt vooraf de kinder- en pauzetips van Thialf.'
      : p.visits === 'vaak' ? 'Vaste gast: jij hoort als eerste wanneer de verkoop voor het volgende toernooi opent.'
      : 'Je mails hieronder zijn hierop afgestemd.';
    return <p className="note ok"><Icon name="check" size={15} /> Dank je, {o.firstName}. {tip}</p>;
  }
  return (
    <form className="profile" onSubmit={submit}>
      <h2 className="display h-sm">Help je ons 20 seconden?</h2>
      <p className="small muted">Optioneel. Hiermee sturen we je alleen wat voor jou klopt. We delen dit niet en je kunt het altijd laten verwijderen. [privacyverklaring linken]</p>
      <div className="lbl">Hoe vaak kom je naar Thialf?</div>
      {seg('visits', [['eerste', 'Eerste keer'], ['soms', 'Af en toe'], ['vaak', 'Elk toernooi']])}
      <div className="lbl">Met wie kom je?</div>
      {seg('with', [['alleen', 'Alleen'], ['partner', 'Met z\'n tweeën'], ['gezin', 'Gezin'], ['vrienden', 'Vrienden']])}
      <div className="grid-2">
        <label>Geboortejaar <i className="opt">optioneel</i><input inputMode="numeric" maxLength={4} placeholder="1990" value={p.birthYear ?? ''} onChange={(e) => setP({ ...p, birthYear: e.target.value.replace(/\D/g, '') })} /></label>
        <label>Postcode (cijfers) <i className="opt">optioneel</i><input inputMode="numeric" maxLength={4} placeholder="8443" value={p.zip4 ?? ''} onChange={(e) => setP({ ...p, zip4: e.target.value.replace(/\D/g, '') })} /></label>
      </div>
      <label>Voor wie kom je kijken? <i className="opt">optioneel</i><input placeholder="Bijv. Jutta Leerdam, of: de massastart" value={p.favorite ?? ''} onChange={(e) => setP({ ...p, favorite: e.target.value })} /></label>
      <div className="lbl">Geslacht <i className="opt">optioneel</i></div>
      {seg('gender', [['m', 'Man'], ['v', 'Vrouw'], ['x', 'Anders']])}
      <button type="submit" className="btn btn-secondary sm" disabled={!p.visits && !p.with && !p.birthYear && !p.zip4 && !p.gender && !p.favorite}>Opslaan</button>
    </form>
  );
}

/** Simulatie van de Brevo-reeks ná de koop: wat je wanneer krijgt, met de mail zelf als voorbeeld. Zie BREVO.md. */
function MailTimeline({ order: o, day, pp }: { order: Order; day: Day; pp: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const prof = getProfile();
  const zone = (o.lines.find((l) => l.kind === 'ticket')?.item as { zone?: Zone } | undefined)?.zone;
  const zi = zone ? zoneInfo[zone] : null;
  const eventDate = new Date(2026, 9, { vr: 30, za: 31, zo: 32 }[day.key]);
  const fmt = (offsetDays: number) => new Date(eventDate.getTime() + offsetDays * 864e5).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' });
  const single = !pp && new Set(o.lines.filter((l) => l.kind === 'ticket').map((l) => l.item.day)).size === 1;
  const mails = [
    { when: 'Nu', t: 'Je e-tickets + wat je kunt verwachten', subject: `Je tickets voor ${day.name.toLowerCase()} ${day.date} · ${event.short}`, pre: 'E-tickets in de bijlage. Deuren 1,5 uur voor de start.', body: <><p>Hoi {o.firstName},</p><p>Je staat {day.name.toLowerCase()} in de <b>{zi?.title}</b>. Je e-tickets zitten in de bijlage; op je telefoon tonen is genoeg.</p><p><b>Wat je kunt verwachten:</b> {day.teaser}</p>{prof?.visits === 'eerste' && <p>Eerste keer in Thialf? Een week vooraf sturen we je hoe een schaatsdag werkt: waar je staat, wanneer je het beste komt, wat je meeneemt.</p>}</> },
    { when: fmt(-7), t: 'Programma, parkeren' + (single ? ' en de rest van het weekend' : ''), subject: `Nog een week: het programma van ${day.name.toLowerCase()}`, pre: 'Starttijden, parkeertip en wie er rijden.', body: <><p>Hoi {o.firstName},</p><p>Nog zeven nachtjes. {day.name} rijden ze: {day.races.join(', ')}.</p><p><b>Parkeren:</b> [P5/P6: welk terrein ligt het dichtst bij de ingang?] Een parkeerticket kost 10,- en je kunt hem nog toevoegen.</p>{single && <p><b>Blijf je het hele weekend?</b> Een passe-partout voor de {zi?.title} is 55,- in plaats van 75,- los. Je {day.name.toLowerCase()}ticket verrekenen we. [upsell alleen zolang de passe-partout verkrijgbaar is]</p>}</> },
    { when: fmt(-1), t: 'Morgen: route, borden en tijden', subject: `Morgen in Thialf: zo kom je op je plek`, pre: `Volg de borden "${zi?.title ?? 'Thialf'}". Deuren open om ${openAt(day.time)}.`, body: <><p>Hoi {o.firstName},</p><p>Morgen is het zover. Deuren open om <b>{openAt(day.time)}</b>, eerste start {day.time.split(' – ')[0]}.</p><p>In Thialf volg je de borden <b>"{zi?.title}"</b>; dat is dezelfde naam als op je ticket.</p>{prof?.with === 'gezin' && <p><b>Met de kinderen:</b> [kindertips Thialf: gehoorbescherming in de bochten, pauzemoment, kinderactiviteit]</p>}<p>Open de schaatsapp voor live uitslagen en het programma op je telefoon.</p></> },
    { when: fmt(+1), t: 'Bedankt + als eerste bij het volgende toernooi', subject: 'Dat was het WCKT. Tot het volgende toernooi?', pre: 'Jouw voorrang: 48 uur eerder tickets voor het volgende toernooi in Thialf.', body: <><p>Hoi {o.firstName},</p><p>Bedankt dat je erbij was in de {zi?.title}. [korte terugblik: uitslagen van {day.name.toLowerCase()}]</p><p><b>Als eerste erbij:</b> bezoekers van het WCKT kunnen 48 uur vóór de publieke start tickets kopen voor [volgend toernooi]. Je link staat hieronder; delen hoeft niet, je plek is zeker.</p>{prof?.visits === 'vaak' && <p>Als vaste gast: wil je een seizoenskaart-aanbod ontvangen zodra dat er is? [optie]</p>}</> },
  ];
  return (
    <section className="section">
      <h2 className="display h-sm">Dit hoor je nog van ons</h2>
      <p className="small muted">Vier mails, meer niet. Elke mail is afgestemd op je dag, je plek{prof ? ' en wat je ons net vertelde' : ''}. Tik om een voorbeeld te zien.</p>
      <ol className="timeline">
        {mails.map((m, i) => (
          <li key={m.t}><button type="button" onClick={() => { setOpen(i); track('mail_preview', { mail: i + 1 }); }}><span className="tl-when">{m.when}</span><span className="tl-t">{m.t}</span><Icon name="mail" size={16} /></button></li>
        ))}
      </ol>
      {open !== null && (
        <Sheet title={`Mail ${open + 1} van 4`} eyebrow={`Voorbeeld · ${mails[open].when}`} onClose={() => setOpen(null)}>
          <MailPreview subject={mails[open].subject} preheader={mails[open].pre}>{mails[open].body}</MailPreview>
          <p className="small muted">Verstuurd door Brevo op basis van je bestelling (dag, vak, aantal) en je antwoorden hierboven. Afmelden kan in elke mail; de ticketmail krijg je altijd.</p>
        </Sheet>
      )}
    </section>
  );
}
const openAt = (time: string) => { const [h, m] = time.split(' – ')[0].split(':').map(Number); const d = new Date(0, 0, 0, h, m - 90); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

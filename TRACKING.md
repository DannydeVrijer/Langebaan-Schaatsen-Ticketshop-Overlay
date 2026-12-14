# Meten: GA4, GTM en Meta

Wat de shop meet, hoe het in productie aangesloten wordt en wat je ermee kunt. De code staat in `src/track.ts`; de events zie je in de demo onderaan elke pagina ("Meetpunten").

## Hoe het werkt

De shop zet elk event in `window.dataLayer`. Dat is de standaard van Google Tag Manager (GTM). In GTM maak je één keer tags voor GA4 en Meta; de shop hoeft daarvoor niet te veranderen.

```
shop  →  dataLayer.push({ event: 'add_to_cart', ecommerce: {...} })
GTM   →  GA4-tag (event + ecommerce)  +  Meta Pixel-tag (AddToCart)
BFF   →  Meta Conversions API (server-side, voor purchase; omzeilt adblockers en iOS-beperkingen)
```

## Events (GA4 e-commerce, standaardnamen)

| Event | Wanneer | Belangrijkste parameters |
|---|---|---|
| `page_view` | elke schermwissel | `page_path` |
| `select_item` | dag gekozen op de startpagina | `day` |
| `view_item_list` | dagpagina geladen | `item_list_id: tickets_za` |
| `add_to_cart` / `remove_from_cart` | + of − bij een ticket | `ecommerce.items[]` (id, naam, dag, vak, prijs, aantal), `value` |
| `view_cart` | mandje geopend | items, value |
| `begin_checkout` | gegevenspagina geopend | items, value |
| `generate_lead` | e-mailadres ingevuld (mandje bewaard) | `source: checkout_email` |
| `add_payment_info` | betaalmethode gekozen | `payment_type` |
| `purchase` | betaling bevestigd | `transaction_id`, `value`, items, `payment_type`, `ref` |
| `payment_failed` | betaling afgebroken | `payment_type` |
| `waitlist_signup` | wachtlijst-inschrijving | `day`, `zone`, `list` (Brevo-lijstnaam) |
| `cart_restored` | bewaard mandje teruggezet | `source: reminder` |
| `referral_visit` | bezoek via vriendenlink `?ref=` | `ref` |
| `share` | vriendenlink gedeeld | `method: whatsapp / clipboard` |
| `profile_completed` | optionele vragen na de koop | `fields[]` |
| `mail_preview` | voorbeeldmail bekeken (demo) | `mail` |

| `keuzehulp_open` / `keuzehulp_result` | keuzehulp geopend / aanrader gekozen | `from`, `zone`, `day`, `q1`, `q2` |

Elk event krijgt automatisch `experiment` mee (`{ start: 'dag' | 'keuzehulp' }`, zie `src/ab.ts`): daarmee bouw je in GA4 een vergelijking per variant. Elk event krijgt ook `ref` mee als de bezoeker via een vriendenlink kwam. Zo zie je in GA4 welk deel van de omzet via vrienden komt.

## Items

Elk ticket is een item met `item_category: ticket`, `item_category2: dag` (vrijdag/zaterdag/zondag/passe-partout) en `item_category3: vak` (noord/zuid/west/oost/vip/mv). Daarmee bouw je in GA4 de trechter per dag en per vak: waar haken mensen af?

## In productie aansluiten

1. **GTM-container** aanmaken, snippet in `index.html` (head + body). Consent Mode v2 aanzetten: zonder toestemming meten GA4 en Meta alleen cookieloos.
2. **GA4**: één "GA4 Event"-tag met trigger *Custom Event* = `.*` (regex) die `event` en `ecommerce` doorgeeft. Conversie markeren: `purchase`, `generate_lead`, `waitlist_signup`.
3. **Meta Pixel** via GTM: `view_item_list` → ViewContent, `add_to_cart` → AddToCart, `begin_checkout` → InitiateCheckout, `purchase` → Purchase (met `value`, `currency`, `content_ids`).
4. **Meta CAPI** server-side: de BFF (`server/bff.mjs`) stuurt bij `status: completed` van Paylogic een Purchase-event met `event_id` = ordernummer, zodat pixel en server ontdubbelen. Zo tel je ook aankopen van bezoekers met adblocker of iOS-trackingbeperking.
5. **Cookiebanner**: nodig voor Meta en GA4 met cookies. Voor de shop zelf (mandje, voorkeur weergave) zijn geen cookies nodig.

## Wat je dan kunt zien

- Trechter per dag en per vak: bekeken → in mandje → checkout → betaald.
- Welke betaalmethode het vaakst afbreekt.
- Hoeveel mandjes via de herinneringsmail alsnog betaald worden (`cart_restored` → `purchase`).
- Omzet via vriendenlinks (`ref`).
- Vraag naar uitverkochte vakken (`waitlist_signup` per dag/vak): input voor de capaciteitsplanning van het volgende toernooi.

## Live (Paylogic)

Bij een echte koppeling vuurt `purchase` niet op de simulatieknop maar op de bedankpagina zodra `GET /orders/{uid}` `status: completed` teruggeeft (`LiveThanks` in `src/screens/Thanks.tsx`). Daar is het nog niet ingebouwd; zie de to-do in KOPPELING.md.

## A/B-testen

De shop kent experimenten in `src/ab.ts`. Een bezoeker krijgt per experiment één keer willekeurig een variant (localStorage); `?v=<variant>` forceert hem. De variant zit in elk event, dus in GA4 maak je een vergelijking (Explore → trechter, segment op `experiment.start`). Pas een winnaar toe als het verschil groot genoeg is voor het aantal kopers: bij een paar honderd bestellingen per event zijn alleen grote effecten meetbaar; kleine verschillen vragen om meerdere events achter elkaar.

Geplande experimenten (teamsessie dec 2026):
1. `start`: dagtegels eerst vs. keuzehulp prominent. Loopt in de demo.
2. `wachtlijst`: tonen vs. verbergen bij uitverkocht. Zorg: remt het de koop? Voordeel: inzicht in vraag.
3. `proof`: aantal fans vs. alleen quote vs. niets.

Nulmeting eerst: leg van de huidige Paylogic-shop vast: bezoekers, conversie, gemiddelde orderwaarde, aandeel mobiel/desktop, aandeel met parkeren, aandeel passe-partout. Zonder nulmeting is "beter" niet aantoonbaar.

## Cookietoestemming en retargeting

- Zonder toestemming: alleen cookieloze metingen (GA4 Consent Mode v2 in "denied"-stand; geen Meta Pixel). De shop zelf heeft geen cookies nodig (mandje en voorkeuren staan in localStorage en vallen onder functioneel).
- Met toestemming (marketing): Meta Pixel + CAPI, GA4 met cookies, retargeting-doelgroepen (bezoekers met `add_to_cart` zonder `purchase`).
- Vraag voor Paylogic: welke consent-oplossing draait op tickets.schaatsen.nl en staat retargeting nu aan? Na te vragen bij Jesse en Thijme (teamsessie).

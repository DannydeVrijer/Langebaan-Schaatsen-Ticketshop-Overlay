# Brevo: mandje-herinnering, wachtlijst en de mailreeks na de koop

Voorstel voor de e-mailautomatisering rond de shop. In de demo is dit gesimuleerd: het mandje wordt lokaal bewaard, de startpagina herkent het, en de bedankpagina toont de vier mails als voorbeeld. In productie doet Brevo het werk; de shop stuurt alleen contacten en events.

## Wat de shop naar Brevo stuurt

| Moment | Brevo-actie | Gegevens |
|---|---|---|
| E-mail ingevuld in de checkout | contact aanmaken/bijwerken + event `cart_saved` | e-mail, voornaam, mandje (regels, bedrag), link om het mandje terug te zetten |
| Betaling bevestigd | event `order_completed` | ordernummer, dag(en), vak, aantal, bedrag, passe-partout ja/nee |
| Wachtlijst | contact toevoegen aan lijst `wachtlijst-wckt-2026-<dag>-<vak>` | e-mail, voornaam |
| Optionele vragen na de koop | attributen bijwerken | `BEZOEKFREQUENTIE` (eerste/soms/vaak), `GEZELSCHAP` (alleen/partner/gezin/vrienden), `GEBOORTEJAAR`, `POSTCODE4`, `GESLACHT` |
| Opt-ins | lijsten `schaatsen-nieuws`, `hos-events`, `hos-whatsapp` | alleen bij vinkje |

Technisch: Brevo Track-API (`/v3/events`) of de contacts-API vanuit de BFF; nooit met de API-sleutel in de browser. De e-tickets zelf blijven van Paylogic komen; Brevo stuurt de mails eromheen.

## Automation 1 – "Je mandje staat nog klaar"

- **Trigger:** event `cart_saved` zonder `order_completed` binnen 60 minuten.
- **Eén mail**, geen korting, geen tweede herinnering. Onderwerp: *Je plekken in de [vak] staan nog klaar*. Inhoud: de regels uit het mandje, één knop "Mandje terugzetten" (link met de regels als parameter), en de FAQ-regel die de meeste twijfel wegneemt ("kinderen t/m 5 gratis", "e-ticket direct in je mail").
- **Stop:** zodra `order_completed` binnenkomt, of als het event-uur is verstreken.
- **Meting:** `cart_restored` → `purchase` in GA4 (zie TRACKING.md).
- **Grondslag:** gerechtvaardigd belang bij een begonnen bestelling; vermeld dat in de privacyverklaring en bied afmelden aan in de mail. Geen verdere marketing zonder opt-in.

## Automation 2 – Wachtlijst

- **Trigger:** voorraad komt terug. De BFF pollt de Paylogic-storefront (`is_sold_out` per product) elke 5 minuten; wordt een uitverkocht product weer beschikbaar, dan start de automation voor de lijst van die dag/dat vak.
- **Mail:** *Er is plek vrijgekomen in de [vak] op [dag]*. Eerlijk over de hoeveelheid ("een paar plekken") en met een directe link naar dat vak (`#/tickets/za?vak=mv`). Eén mail; wie niet reageert, blijft op de lijst tot het toernooi voorbij is.
- **Na afloop:** de lijst is input voor de capaciteit van het volgende toernooi en krijgt als eerste de aankondiging daarvan (met opt-in-vraag in de wachtlijstbevestiging).

## Automation 3 – De reeks na de koop (4 mails)

Trigger: `order_completed`. Alle mails gebruiken dag, vak en de optionele attributen. In de demo zijn ze te lezen op de bedankpagina.

| # | Wanneer | Onderwerp | Inhoud | Personalisatie |
|---|---|---|---|---|
| 1 | direct | Je tickets voor [dag] · WCKT | e-tickets (van Paylogic) + wat je kunt verwachten (teaser van de dag), deurtijd | `BEZOEKFREQUENTIE=eerste` → aankondiging "zo werkt een schaatsdag"-mail |
| 2 | −7 dagen | Nog een week: het programma van [dag] | afstanden, bekende rijders, parkeertip + parkeerticket | één dag gekocht en passe-partout nog verkrijgbaar → upsell met verrekening |
| 3 | −1 dag | Morgen in Thialf: zo kom je op je plek | deuren open, route, borden "[vak]" (zelfde naam als het ticket), link schaatsapp | `GEZELSCHAP=gezin` → kindertips |
| 4 | +1 dag | Dat was het WCKT. Tot het volgende toernooi? | terugblik, voorrang: 48 uur vóór de publieke verkoop van het volgende toernooi | `BEZOEKFREQUENTIE=vaak` → seizoensaanbod |

Regels: nooit meer dan deze vier zonder opt-in; mail 2–4 hebben een afmeldlink (mail 1 is transactioneel). Alle tijden in Europe/Amsterdam; verzending 's avonds 19:30 (hoogste open-rate voor consumenten in onze eigen Brevo-data: [check in Brevo-rapportage]).

## Automation 4 – Vriendenlink (optioneel)

Koopt iemand via `?ref=<ordernummer>`, dan krijgt de oorspronkelijke koper één berichtje: *[Voornaam] gaat ook! Jullie staan zaterdag samen in de [vak].* Geen beloning in geld; de bevestiging is de beloning. Alleen als beide kopers een opt-in voor WhatsApp of mail hebben.

## Lijsten en attributen aanmaken

Lijsten: `wachtlijst-wckt-2026-vr-mv` … per dag/vak (de shop maakt de naam in `src/crm.ts`), `schaatsen-nieuws`, `hos-events`, `hos-whatsapp`.
Attributen (contact): `VOORNAAM`, `BEZOEKFREQUENTIE`, `GEZELSCHAP`, `GEBOORTEJAAR`, `POSTCODE4`, `GESLACHT`, `LAATSTE_EVENT`, `LAATSTE_VAK`.

## Nog te beslissen

- Verzendnaam en afzender: *Schaatsen.nl tickets* of *House of Sports*? (In de demo: Schaatsen.nl tickets.)
- Of de ticketmail (mail 1) van Paylogic blijft komen en Brevo alleen de "wat je kunt verwachten"-mail erachteraan stuurt, of dat Paylogic de tickets als bijlage aan de BFF levert zodat alles in één mail kan.
- Parkeer- en kindertips: inhoud aanleveren (placeholders staan tussen [ ] in `src/screens/Thanks.tsx`).

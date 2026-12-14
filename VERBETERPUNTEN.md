# Huidige Paylogic-shop vs. v2 (fictief voorbeeld)

Bekeken op 5 okt 2026: tickets.schaatsen.nl, World Cup Kwalificatietoernooi. Flow: dagkeuze → tickets → parkeren → winkelwagen (20 min) → afrekenen → betalen.

## Wat beter kan in de huidige shop

| # | Nu | Probleem | In v2 |
|---|---|---|---|
| 1 | Programma staat in een afbeelding | Kleine letters, niet leesbaar op mobiel, niet zoekbaar of voorleesbaar | Echte tekst per dag + onderblad met alle afstanden |
| 2 | Dagkaarten zonder prijs | Je ziet pas na klikken wat het kost | "vanaf"-prijs en tijden op elke dagkaart |
| 3 | Productnamen als "Ireen Wüst bocht - Noord - kids - 31 okt" | Technisch, lang, dubbele info (dag staat er al) | Eén kaart per vak, regels "Volwassene (13+)" / "Kind (6 t/m 12 jaar)" |
| 4 | Zitplaatsen in een carrousel (Vorige/Volgende) | VIP valt buiten beeld, slecht te vergelijken | Alles onder elkaar, gegroepeerd Staan · Zitten · Beleven · Toegankelijk |
| 5 | Aantal kiezen + daarna "Toevoegen" | Extra stap; mensen denken dat het al in het mandje zit | + telt direct mee, teller op dagtabblad en mandje |
| 6 | Kids-leeftijd en VIP-inhoud achter een klein i-icoon | Belangrijke info verstopt | Duidelijke link + leesbaar onderblad, VIP als opsomming met voordelen |
| 7 | Plattegrond alleen als plaatje op de startpagina | Niet gekoppeld aan de producten | Tik op een vak → spring naar dat ticket; elke kaart toont waar je zit |
| 8 | Parkeren: lange lijst met uitverkochte terreinen | Ruis | Alleen beschikbare terreinen, vol samengevat in één regel; alleen jouw dagen |
| 9 | Mandje: €22,50 + fees, terwijl de shop €25,00 toonde | Prijs lijkt te veranderen | Overal dezelfde prijs, servicekosten als "waarvan" |
| 10 | Timer zonder uitleg | Voelt als druk | "We houden je plekken nog 18:20 voor je vast" + herstel na verlopen |
| 11 | Afrekenen: 13 velden onder elkaar, landenlijst van ~250 | Lang, geen uitleg waarom | Genummerde blokken, reden per vraag, NL/BE/DE/NO bovenaan, segmentknoppen |
| 12 | Opt-ins en voorwaarden in één blok | Onduidelijk wat je krijgt | Los, uit, met waardebelofte; "Afmelden kan altijd" |
| 13 | Knop "Betaal € 25,00" onderaan lange pagina | Ver weg op mobiel | Vaste actiebalk met bedrag, altijd in duimbereik |

## Advies voor de Paylogic-configuratie (ook zonder eigen shop)

- **Geslacht, geboortedatum en adres**: zijn die echt nodig? Elk verplicht veld kost conversie. Maak ze optioneel of schrap ze als er geen concreet doel is (en AVG: dataminimalisatie).
- **Productnamen** in de backoffice inkorten: dag weglaten in de naam (staat al in de pagina), "kids" → "Kind 6–12 jaar".
- **Programma als tekst** in de eventbeschrijving zetten i.p.v. alleen als afbeelding.
- **Parkeren**: "Toon alleen aanbevolen producten" standaard aan.

## Marketingtechnieken in v2 (bronnen: map Marketing Algemeen)

In de shop zit op elk scherm een knop **Waarom?** met de keuzes en bron. Samengevat:

- Eén doel en één knop per scherm (DotCom Secrets) · stap X van 5 (Online invloed)
- Kleine eerste stap: eerst de dag (Influence – commitment)
- Keuzes beperken en groeperen (Online invloed)
- Value ladder: passe-partout-tip na 2 dagen, met echte rekensom (DotCom Secrets)
- Offer stack voor VIP (DotCom/Expert Secrets)
- Echte quotes van fans en schaatsers (Influence – social proof); geen verzonnen aantallen
- Eerlijke schaarste: alleen "uitverkocht"/"beperkt" als het klopt (Influence, Rapport 1 §7.6)
- Timer als service, nooit resetten (Rapport 1 §6.4)
- Reason why bij elk veld (Influence)
- Bescherming en opt-ins nooit vooraf aangevinkt (EU-consumentenrecht, AVG)
- Confettiregen + één vervolgaanbod met even zichtbare "nee" + delen met vrienden (Online invloed, DotCom Secrets, Tornado)

## Bewust niet gedaan

Nep-aftellers, "X mensen kijken nu", verzonnen reviews, vooraf aangevinkte extra's, verstopte "nee"-knoppen, hype-toon.

## v2.1 – lessen van bol.com

bol.com blokkeert automatische bezoekers; dit is gebaseerd op analyses van hun aanpak ([Frankwatching 2015](https://www.frankwatching.com/archive/2015/09/07/zo-doet-bol-com-aan-conversieoptimalisatie-op-de-betaalpagina/), [Frankwatching 2018](https://www.frankwatching.com/archive/2018/05/07/meer-conversie-op-jouw-winkelwagenpagina-10-tips/), [Rylee](https://rylee.nl/nl/blog/de-waarde-van-upsell-en-crosssell-technieken-bij-het-verkopen-op-bol.com)).

| bol.com doet | In de ticketshop |
|---|---|
| Product en prijs eerst | Startpagina = tickets; programma/plattegrond/vragen achter een knop |
| Belofte herhalen (bezorging, retour) | Zekerheden-balk: e-ticket direct in je mail · veilig betalen · kinderen t/m 5 gratis; herhaald in het mandje |
| Pop-up na "In winkelwagen" + "vaak samen gekocht" | Toegevoegd-melding met passe-partout-upgrade en max. 2 extra's (kindticket, parkeren). Bewust "Handig erbij": zonder verkoopdata geen "vaak samen gekocht" |
| Mandje rechtsboven met teller | Mandje-icoon met aantal en reserveringstijd |
| Besparing tonen | Doorgestreepte prijs bij passe-partout (echte som van 3 dagen) en "je bespaart" in het mandje |
| Geen onverwachte kosten | "Geen extra kosten bij het betalen" onder het totaal |
| FAQ waar de twijfel ontstaat | Vragen onder het mandje en als knop op de startpagina |
| Postcode + huisnummer | Adres wordt opgezocht (gesimuleerd; in het echt een postcode-API) |
| Betaalmethode met social proof | "Meest gebruikt in NL" bij iDEAL |
| Navigatie weg in checkout | Alleen terug naar je mandje |

Niet overgenomen: sterren/reviews en "bestseller"-labels (geen echte data), kortingscodes en exit-intent-kortingen.

## v2.2 – rustiger

Feedback: te druk. Aangepast:
- Startpagina van ~9 lagen naar 4 vóór het eerste ticket: titel + datum, dagkeuze (één schakelbalk met prijs), één regel uitleg, de vakkenlijst.
- Vakken als compacte rijen (plattegrondje, naam, één regel, vanaf-prijs); tik om aantallen te kiezen.
- Weg: filterknoppen, stappenbalk op de start, labels, quote per kaart, "incl. servicekosten" per regel, kaders om alles.
- "Waarom?"-knoppen alleen in demomodus (schakelaar onderaan de pagina).

## v2.3 – meten, terughalen en de tijd ná de koop (9 dec 2026)

Uit de doorloop van 9 dec: de funnel zelf lekte weinig meer; de winst zat vóór en ná de shop en in wat niet gemeten werd.

| Zwak punt | Nu |
|---|---|
| Niets gemeten, geen e-mail vóór stap 4 | GA4 e-commerce-events in de dataLayer (`src/track.ts`, zie TRACKING.md); e-mail is het eerste veld en bewaart het mandje → "je mandje staat klaar" (BREVO.md, automation 1); de startpagina herkent het mandje bij terugkomst |
| Uitverkocht = doodlopende weg | Tik op een uitverkocht vak: alternatieve dagen + wachtlijst (naam + e-mail → Brevo-lijst per dag/vak) |
| Geboortedatum en geslacht verplicht | Weg uit de checkout. Alleen wat de betaalmethode vraagt (PayPal: adres; iDEAL: niets). Optioneel ná de koop: "Help je ons 20 seconden?" met directe personalisatie |
| Social proof dun | Per vak: aantal fans vorig toernooi + bezoekersquote in de uitklap (placeholders [ ] tot de Paylogic-cijfers binnen zijn); onderaan een fan in plaats van een schaatser |
| Bedankpagina stopte | WhatsApp-vriendenlink met dag, vak en ref-code (meetbaar); vier mails zichtbaar als tijdlijn met voorbeeld; profielvragen sturen de inhoud |
| "Is dit de echte shop?" | Balk "Officiële ticketverkoop · KNSB & House of Sports" boven elk scherm |
| Dagtegels inwisselbaar | Eén regel per dag: Openingsavond / Sprintmiddag / Slotdag / Het hele toernooi; bekende rijders per dag zodra de deelnemerslijst er is |
| FAQ doorverkoop leeg | Conceptantwoord, te bevestigen bij KNSB/Paylogic |

Nog aan te leveren (placeholders tussen [ ]): rijders per dag, aantallen per vak uit Paylogic, parkeer- en kindertips voor mail 2 en 3, doorverkoopbeleid, privacyverklaring-links.

## v2.4 – teamsessie prototypes vergelijken (dec 2026)

Verwerkt uit de sessie waarin drie prototypes naast elkaar lagen:

| Idee uit de sessie | In de shop |
|---|---|
| Keuzehulp | "Help me kiezen": twee vragen → aanrader met reden en prijs → dag. Als **A/B-experiment** `start`: variant `keuzehulp` (knop in de hero) vs `dag` (linkje onder de tegels). Wissel in de demo-footer of met `?v=keuzehulp`. Zo beantwoorden we de open vraag "start met keuzehulp of met dag kiezen?" met data. |
| Zicht vanaf je plek (360°) | Placeholder per vak in de uitklap (`zoneInfo[].view`); beelden regelen via TEN/Ann, Wouter bij het NK Allround. |
| Voortgangsbalk | Stond er al (`StepBar`). |
| Sociaal bewijs en schaarste | Stond er al; besluit sessie bevestigd: schaarste alleen bij echte beperkte voorraad (`limited`/`soldOut` uit Paylogic). |
| Uitgelichte aanrader | "Onze tip"-labels + de aanrader uit de keuzehulp. |
| Parkeer-upsell met extra herinnering bij afrekenen | Order bump in stap 4: eerste beschikbare terrein op de bezoekdag, één knop, nooit vooraf aangevinkt. |
| Bedankpagina met WhatsApp | Stond er al (vriendenlink met ref-code). |
| Bedankvideo | Placeholder op de bedankpagina; open: wie spreekt hem in? |
| A/B-testen i.p.v. discussiëren | `src/ab.ts`: variant per bezoeker, zit in elk meetpunt (`experiment`), zodat GA4 de trechter per variant laat zien. Kandidaat-experimenten: startscherm, wachtlijst tonen/verbergen, vorm van sociaal bewijs. |

Open vragen uit de sessie en waar ze staan:
- Wachtlijst wel/niet tonen → als experiment opnemen (zie TRACKING.md); de inschrijvingen zijn sowieso input voor de capaciteitsvraag.
- Welke vorm van sociaal bewijs mag → alleen echte cijfers; bij lage aantallen het cijfer weglaten en de quote laten staan (de shop verbergt `proof` als het veld leeg is).
- Eén shop voor meerdere events in één bestelling → vraag aan Paylogic (capaciteit, zitplaatsindeling, geldstromen).
- Retargeting en cookietoestemming → TRACKING.md; na te vragen bij Jesse en Thijme.
- Nulmeting huidige shop en verdeling mobiel/desktop → vastleggen vóór de A/B-tests (Fleur).

## v2.5 – de beste onderdelen van de twee andere prototypes (14 dec 2026)

Uit "Prototype ideale ticketshop · NK Allround & Sprint" (A) en het rapport "De nieuwe ticketshop" (B), gefilterd op wat ook in de notulen van de teamsessie stond en nog niet in deze shop zat:

| Onderdeel | Uit | In de shop |
|---|---|---|
| Prijs en beschikbaarheid vóór de klik | A | Per dagtegel bolletjes Staan / Zitten / VIP / MIVA: groen = te koop, oranje = beperkt, doorgestreept = uitverkocht (`Avail`) |
| Eén aanrader, de rest rustig | A | Zondag heeft een rand en het label "Aanrader · 8 onderdelen, de ontknoping" (`days[].recommended`); de andere tegels blijven rustig |
| Alleen wat te koop is bovenaan | A | Uitverkochte vakken zakken naar een eigen groep "Uitverkocht op deze dag" onderaan, met wachtlijst/alternatief |
| "Meest gekozen"-label | A | `zoneInfo[].popular`; nu placeholder `[Meest gekozen]` op de Ireen Wüst bocht tot Paylogic het bevestigt |
| Mis de ontknoping niet (upgrade naar passe-partout) | A, B | In het mandje: één losse dag in het mandje → "Maak er een passe-partout van: + 30,- p.p." met één tik (echte bedragen uit de catalogus) |
| Parkeren als vinkje, geen verplichte stap | A, B | Vinkje met terreinkeuze in het mandje; de parkeerherinnering in stap 4 blijft als tweede kans |
| iDEAL voorgeselecteerd, knop noemt methode | A | "Betaal 65,- met iDEAL"; Apple Pay toegevoegd aan de voorbeeldlijst [check Paylogic] |
| Betaallogo's en afzender | A | Rij onder de betaalknop: iDEAL, Apple Pay, Visa, Mastercard, Bancontact · Betaling via Paylogic by Eventim |
| NS-banner uit de kooproute | A | Reistip pas op de bedankpagina, bij "Zo ziet jouw dag eruit" |
| "Zo ziet jouw dag eruit" | A | Tijdlijn per dag op de bedankpagina (`days[].timeline`): Thialf open, eerste start, slotrit, einde |
| Cookiemelding klein en onderin | A | Dunne balk onderaan, schuift boven de actiebalk; keuze gaat naar Consent Mode. In het echt: aan Paylogic |
| Sfeerloop bovenaan | A | `event.heroVideo` (stille loop) wordt getoond zodra er een bestand is; tot die tijd de foto |
| Tickets in wallet | B | Knop "Bewaar in Apple Wallet of Google Wallet" [Paylogic: wallet-pass?] |
| Groep en cadeau: ticket per persoon doorsturen | B | Knop bij meer dan één ticket [Paylogic-personalisatie] |
| Data-verrijking: favoriete schaatser | B | Vraag "Voor wie kom je kijken?" in de optionele profielvragen |
| Doorverkoop na aankoop: EK en NK Afstanden | B | "Tot ziens"-blok noemt de volgende toernooien (`event.nextEvents`) met 48 uur voorrang |
| Klaar voor AI-assistenten | B | schema.org `SportsEvent` + `Offer` als JSON-LD in `index.html` |

Bewust niet overgenomen: AI-assistent als verkoper (eerst de keuzehulp meten), dynamische prijzen, trein als product in het mandje (de notulen kozen voor geen uitgangen in de kooproute).

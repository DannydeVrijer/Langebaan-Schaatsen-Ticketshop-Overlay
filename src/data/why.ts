/**
 * "Waarom zo?" – per scherm wat er anders is dan de huidige Paylogic-shop en welke
 * marketingtechniek erachter zit. Bronnen: map Team Events Marketing/context/Marketing Algemeen.
 * INF = Influence (Cialdini) · OI = Online invloed · DCS = DotCom Secrets · ES = Expert Secrets ·
 * R1 = Rapport 1 De perfect converterende mail · R2 = Rapport 2 De Boekenbijbel · TOR = Online marketing tornado
 */
export type Why = { t: string; s: string; bron: string };

export const why: Record<string, { title: string; items: Why[] }> = {
  day: {
    title: 'Tickets kiezen (startpagina)',
    items: [
      { t: 'Startbeeld in de stijl van de aankleding van Thialf', s: 'Blauwe duotoon-foto in de witte baanring en de regel "Beleef de magie van schaatsen": hetzelfde beeld als de abri\'s, entreedoeken en trussen in Thialf. Wie de shop ziet, herkent later het stadion, en andersom.', bron: 'Aankleding Thialf (TEN Content Agency, Frame.io) · INF – consistentie' },
      { t: 'Balk "Officiële ticketverkoop · KNSB & House of Sports"', s: 'Boven elk scherm. Neemt de vraag "is dit wel de echte shop?" weg, zodat niemand eerst elders gaat checken. Zeker belangrijk nu de shop niet meer op tickets.schaatsen.nl draait.', bron: 'INF – autoriteit · OI – onzekerheid wegnemen' },
      { t: 'Elke dag één regel: wat maak je mee', s: '"Openingsavond · de 5000 m", "Sprintmiddag", "Slotdag · massastart en 10 km". De tegels zijn niet meer inwisselbaar; je kiest bewust in plaats van te gokken.', bron: 'OI – onderscheidende opties · DCS – hook per aanbod' },
      { t: 'Bekende rijders per dag', s: 'Zodra de deelnemerslijst er is: "Op het ijs: …". Namen geven een reden om juist déze dag te kiezen. Tot die tijd placeholders tussen [ ].', bron: 'INF – sympathie/autoriteit · ES – attractive character' },
      { t: 'Social proof per vak', s: 'In de uitklap: aantal fans vorig toernooi en een bezoekersquote van magievanschaatsen.nl. Alleen echte cijfers uit Paylogic; placeholders [ ] tot ze binnen zijn. Onderaan een fan in plaats van een schaatser: bezoekers geloven bezoekers.', bron: 'INF – sociale bewijskracht · R1 – nooit verzonnen bewijs' },
      { t: 'Uitverkocht is geen doodlopende weg', s: 'Tik op een uitverkocht vak: eerst de dagen waarop dit vak nog wél kan, dan de wachtlijst (naam + e-mail). De inschrijving gaat naar een Brevo-lijst per dag/vak; zodra Paylogic weer voorraad meldt, krijgt de wachtlijst als eerste bericht.', bron: 'OI – alternatief bieden · INF – schaarste met uitweg' },
      { t: 'Vriendenlink herkennen', s: 'Komt iemand via de WhatsApp-link van een koper (?ref=…&vak=…), dan staat het juiste vak al open en zegt de shop: "kies dezelfde dag en plek, dan staan jullie samen". De aankoop wordt gemeten op de ref-code.', bron: 'INF – unity · TOR – community' },
      { t: 'Keuzehulp als A/B-variant', s: 'Twee vragen (staan/zitten, wat vind je belangrijk) → één aanrader met reden en prijs, dan de dag. Variant "keuzehulp" zet de knop in de hero, variant "dag" alleen een linkje onder de tegels. Welke beter werkt beslist de meting, niet de smaak.', bron: 'Teamsessie dec 2026 · OI – keuzestress verlagen · A/B i.p.v. discussie' },
      { t: 'Zicht vanaf je plek', s: 'In elke vak-uitklap komt een foto of 360°-beeld vanaf de tribune. Dat is het antwoord op de vraag "wat zie ik daar eigenlijk?", de grootste twijfel bij zitplaatsen. Nu nog een placeholder tot de beelden er zijn.', bron: 'Teamsessie dec 2026 · OI – onzekerheid wegnemen' },
      { t: 'Stap 1: eerst je dag kiezen', s: 'Zoals in de huidige shop begin je met de dag. Geen dag voorgeselecteerd: elke dag als duidelijke keuze met tijden en vanaf-prijs. Daarna pas de plekken.', bron: 'INF – kleine eerste stap · OI – keuzehulp' },
      { t: 'Direct tickets, geen programma voorop', s: 'Zoals een productpagina bij bol.com: je ziet meteen wat je kunt kopen en wat het kost. Programma, plattegrond en vragen staan achter een knop.', bron: 'bol.com – product en prijs eerst · DCS – één doel per pagina' },
      { t: 'Rust: één keer zeggen, niet overal', s: '"Inclusief servicekosten" en "kinderen t/m 5 gratis" staan één keer bovenaan in plaats van bij elke regel. Zekerheden (e-ticket, veilig betalen) staan rustig onder de lijst en in het mandje.', bron: 'bol.com – belofte herhalen · OI – afleiding verwijderen' },
      { t: '"Vanaf"-prijs per dag in de tabbladen', s: 'Prijs zichtbaar vóór je kiest, zoals bij varianten op bol.com.', bron: 'bol.com – prijs vooraf · DCS – value ladder' },
      { t: 'Toegevoegd-melding met "Handig erbij"', s: 'Na de eerste + verschijnt een onderblad: bevestiging, passe-partout-upgrade en max. 2 relevante extra\'s (kindticket, parkeren). Verder kiezen of naar je mandje.', bron: 'bol.com – pop-up winkelwagen & cross-sell (max. 3–4 suggesties)' },
      { t: 'Prijzen zonder €-teken', s: 'Zoals bol.com: 25,- en 12,⁵⁰ in plaats van € 25,00. Rustiger en sneller te scannen; in een Nederlandse shop is de valuta vanzelfsprekend. Schermlezers horen wel "25 euro".', bron: 'bol.com – prijsweergave' },
      { t: 'Doorgestreepte prijs alleen als hij klopt', s: 'Passe-partout: 75,- → 55,- is de echte som van 3 losse dagen. Geen verzonnen "van"-prijzen.', bron: 'Frankwatching – laat besparing zien · INF – contrast' },
      { t: 'Geen "Bestseller"-labels', s: 'bol.com gebruikt labels op basis van verkoopdata. Die hebben we niet, dus geen labels; de lijst blijft rustig.', bron: 'R1 – verboden: verzonnen bewijs' },
      { t: 'Alle vakken in één oogopslag', s: 'Nu: lange lijst met technische namen en een carrousel. Hier één rustige lijst: per vak plattegrondje, naam, één regel uitleg en vanaf-prijs. Tik om open te klappen; volwassene en kind staan samen.', bron: 'OI – keuzes verminderen, verwachte inspanning verlagen' },
      { t: 'Direct toevoegen met + en −', s: 'Nu: aantal kiezen én daarna "Toevoegen". Hier telt de + direct mee; teller in het mandje-icoon rechtsboven.', bron: 'OI – Jenga-techniek · bol.com – mandje rechtsboven met teller' },
      { t: 'Eerlijke schaarste', s: 'Alleen "Uitverkocht" en "Beperkt beschikbaar" als het zo is, plus een alternatief ("kies een andere dag").', bron: 'INF – echte schaarste · R1 §7.6' },
    ],
  },
  parking: {
    title: 'Parkeren',
    items: [
      { t: 'Alleen de dagen uit je mandje', s: 'Nu: een vinkje "Toon alleen aanbevolen producten". Hier standaard de juiste dag(en), de rest inklapbaar.', bron: 'OI – keuzehulp' },
      { t: 'Eén eerlijke reden', s: '"Rond Thialf is het druk; met een ticket weet je zeker dat je plek hebt." Eén angstregister, met uitweg.', bron: 'OI – loss aversion · R1 §6.4' },
      { t: '"Geen parkeren nodig" even zichtbaar', s: 'Overslaan is net zo makkelijk als toevoegen.', bron: 'R1 §11.2 – geen verstopte nee' },
    ],
  },
  cart: {
    title: 'Winkelmand',
    items: [
      { t: 'Timer als service, niet als dreiging', s: '"We houden je plekken nog 18:20 vast." Bij verlopen: je keuzes staan klaar om terug te zetten.', bron: 'R1 §6.4 – benoem kosten, dreig niet' },
      { t: 'Prijs zoals je hem kende', s: 'Nu: tickets € 25,00 in de shop, € 22,50 in het mandje + fees. Hier dezelfde prijs overal, servicekosten als "waarvan".', bron: 'OI – onzekerheid in checkout wegnemen' },
      { t: 'Aanpassen en verwijderen per regel', s: 'Omkeerbaarheid verlaagt de drempel om door te gaan.', bron: 'OI – omkeerbaarheid · bol.com – inline wijzigen' },
      { t: 'Besparing en "geen extra kosten"', s: 'Toon wat je bespaart met de passe-partout en dat er bij betalen niets bijkomt.', bron: 'Frankwatching – besparing tonen, geen onverwachte kosten' },
      { t: 'Vragen op het moment van twijfel', s: 'Korte FAQ onder het totaal, in plaats van een aparte pagina.', bron: 'bol.com – FAQ waar de vraag ontstaat' },
    ],
  },
  checkout: {
    title: 'Gegevens & betalen',
    items: [
      { t: 'Parkeerherinnering bij afrekenen', s: 'Zit er geen parkeerticket in het mandje, dan één regel met het eerste beschikbare terrein en de prijs, met een Toevoegen-knop. Eén keer, niet aangevinkt, en alleen als er nog plek is.', bron: 'Teamsessie dec 2026 · DCS – order bump · R1 – niet vooraf aangevinkt' },
      { t: 'E-mail als eerste veld: mandje bewaard', s: 'Zodra het e-mailadres klopt, bewaren we mandje + adres ("Mandje bewaard"). Haakt iemand af, dan kan Brevo na een uur één eerlijke mail sturen: "je mandje staat nog klaar", zonder korting. Bij terugkomst herkent de startpagina het mandje.', bron: 'OI – verlaten winkelwagen · R1 – één herinnering, geen druk' },
      { t: 'Alleen wat de betaling nodig heeft', s: 'Naam, e-mail en land. Geboortedatum, geslacht en adres alleen als de gekozen betaalmethode erom vraagt (PayPal wel, iDEAL niet). De vragen "om bezoekers beter te leren kennen" staan nu optioneel op de bedankpagina.', bron: 'OI – verwachte inspanning · AVG – dataminimalisatie' },
      { t: 'Velden gegroepeerd, met reden', s: 'Nu: 13 velden onder elkaar, incl. landenlijst van 250 opties. Hier in blokken, NL/BE/DE bovenaan en per vraag waarom we het vragen.', bron: 'INF – reason why · OI – verwachte inspanning' },
      { t: 'Bescherming: kiezen, niet vooraf aangevinkt', s: 'Ja/Nee als gelijke opties. Nooit voor de koper aangevinkt.', bron: 'DCS – order bump · EU-consumentenrecht (algemeen)' },
      { t: 'Opt-ins los, uit, met waardebelofte', s: 'Per vinkje wat je krijgt. Nooit voorwaarde voor de aankoop.', bron: 'R1 §2.5 · AN – AVG' },
      { t: 'Knop noemt het bedrag', s: '"Betaal 60,-" – geen verrassing in de laatste stap.', bron: 'OI – benoem gedrag letterlijk' },
      { t: 'Postcode + huisnummer = adres', s: 'Zoals bij bol.com: in Nederland vul je alleen postcode en huisnummer in, de rest wordt opgezocht. Scheelt 2 velden.', bron: 'bol.com – formulier optimaliseren' },
      { t: '"Meest gebruikt in NL" bij iDEAL', s: 'bol.com laat zien welke betaalmethode de meeste mensen kiezen. iDEAL is de meest gebruikte online betaalmethode in Nederland.', bron: 'bol.com – social proof bij betaalmethode' },
      { t: 'Geen afleiding', s: 'Geen menu of links weg uit de checkout; alleen terug naar je mandje.', bron: 'bol.com – navigatie verbergen in checkout' },
    ],
  },
  thanks: {
    title: 'Bedankt',
    items: [
      { t: 'Confettiregen', s: 'Beloon de aankoop zichtbaar: "Je bent erbij!"', bron: 'OI – confettiregen' },
      { t: 'Eén vervolgaanbod, met even zichtbare "nee"', s: 'Parkeren of passe-partout ná de aankoop, nooit ervoor.', bron: 'DCS – upsell na aankoop' },
      { t: 'Bewegwijzering met dezelfde namen', s: 'De borden in Thialf zeggen "Ireen Wüst bocht", "Tribune West": precies wat op je ticket en in de shop staat. De bedankpagina zegt welk bord je volgt.', bron: 'Aankleding Thialf – abri bewegwijzering · OI – verwachte inspanning verlagen' },
      { t: '"Zien we jou bij het volgende toernooi?"', s: 'Dezelfde vraag als op de QR-abri bij de uitgang, nu op de bedankpagina met link naar de schaatskalender. Tot ziens!', bron: 'Aankleding Thialf – QR-abri · DCS – volgende stap in de value ladder' },
      { t: 'Bedankvideo', s: 'Twintig seconden van het ijs, direct na de bevestiging: het moment van hoogste blijdschap. Open vraag uit de teamsessie: wie spreekt hem in?', bron: 'Teamsessie dec 2026 · DCS – peak-end' },
      { t: 'Neem iemand mee via WhatsApp', s: 'Vriendenlink met dag, vak en ref-code: wie erop tikt, ziet dezelfde plek al openstaan. Geen korting nodig; samen gaan is de beloning. De ref-code maakt meetbaar hoeveel tickets via vrienden komen.', bron: 'TOR – community · INF – unity · DCS – referral zonder incentive' },
      { t: '"Help je ons 20 seconden?" ná de koop', s: 'De vragen die eerst verplicht in de checkout stonden, nu optioneel met reden en direct iets terug: de mails hieronder passen zich aan (eerste keer, gezin, vaste gast). Gaat naar Brevo-attributen.', bron: 'INF – commitment na de koop · OI – reciprociteit' },
      { t: 'Vier mails, zichtbaar vooraf', s: 'De koper ziet wat hij wanneer krijgt (nu, −7 dagen, −1 dag, +1 dag) en kan elke mail alvast lezen. Transparantie verlaagt afmeldingen; de reeks doet de upsell (passe-partout) en de voorverkoop van het volgende toernooi.', bron: 'DCS – follow-up funnel · R1 – verwachting managen' },
    ],
  },
};

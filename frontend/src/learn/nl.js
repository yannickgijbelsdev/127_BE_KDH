// The Dutch text of every tutorial. Same shape as en.js.
// need: what you need before you start. parts: one or more lists of steps, each with a title when there are several.
// **bold** marks a button or menu exactly as it is on the screen, `code` marks something to copy.
export const NL = {
  'outlook-add-account': {
    need: ['Je e-mailadres en wachtwoord', 'Bij tweestapsverificatie: je telefoon'],
    parts: [
      { title: 'Nieuwe Outlook', steps: [
        'Open Outlook en ga naar het tabblad **Beeld** (soms **Weergave**). Klik op **Instellingen weergeven**.',
        'Kies **Accounts** en daarna **Uw accounts**.',
        'Klik op **Account toevoegen**, kies een voorgesteld account of typ je e-mailadres, en klik op **Doorgaan**.',
        'Vul je wachtwoord in als Outlook erom vraagt en klik op **Gereed**.',
      ] },
      { title: 'Klassieke Outlook', steps: [
        'Klik op **Bestand** en dan op **Account toevoegen**.',
        'Typ je e-mailadres en klik op **Verbinding maken**.',
        'Vul je wachtwoord in als Outlook erom vraagt. Klik op **OK** en daarna op **Voltooien**.',
      ] },
    ],
    faq: [
      ['Hoe weet ik welke Outlook ik heb?', 'Zie je linksboven een menu **Bestand** met daarin **Account toevoegen**, dan heb je de klassieke Outlook. In de nieuwe Outlook staan de accounts onder de instellingen.'],
      ['Outlook vraagt om een app-wachtwoord. Wat is dat?', 'Sommige aanbieders, zoals iCloud en Yahoo, laten je gewone wachtwoord niet toe in een mailprogramma. Je maakt dan op hun website een apart wachtwoord voor Outlook en plakt dat in het venster.'],
      ['Outlook vindt mijn instellingen niet. Wat nu?', 'Kies in de klassieke Outlook **Geavanceerde opties** en vink **Ik wil mijn account handmatig instellen** aan. Kies meestal **IMAP** en vul de servers in die je van je aanbieder kreeg.'],
    ],
  },
  'outlook-signature': {
    need: ['De nieuwe Outlook voor Windows', 'De tekst van je handtekening, en eventueel een klein logo'],
    parts: [{ steps: [
      'Klik op **Bestand** en dan op **Instellingen**.',
      'Kies **Accounts** en daarna **Handtekeningen**. Heb je meer accounts, kies dan eerst het juiste.',
      'Klik op **Handtekening toevoegen** en geef ze een naam, bijvoorbeeld "Werk".',
      'Typ je handtekening in het vak en maak ze op. Houd het kort: naam, functie, bedrijf, telefoon.',
      'Vink onderaan aan of ze bij nieuwe berichten hoort, en bij antwoorden en doorgestuurde berichten.',
      'Klik op **Opslaan**. Open een nieuwe e-mail om te zien of ze er goed uitziet.',
    ] }],
    faq: [
      ['Hoe zet ik een andere handtekening in één mail?', 'Klik in een nieuw bericht op het tabblad **Bericht** op **Handtekening** en kies de handtekening die je wilt.'],
      ['Werkt dit ook in de klassieke Outlook?', 'Daar staat het op een andere plek. Op de pagina van Microsoft onder "Bronnen" kies je het tabblad voor de klassieke Outlook.'],
      ['Mijn logo is veel te groot. Hoe los ik dat op?', 'Maak de afbeelding eerst kleiner, bijvoorbeeld 200 pixels breed, en voeg ze dan pas in. Dat kan met [Fotoformaat aanpassen](/tools/image-resize).'],
    ],
  },
  'outlook-out-of-office': {
    need: ['Een Microsoft 365-, Exchange- of Outlook.com-account', 'De data waarop je weg bent'],
    parts: [
      { title: 'Nieuwe Outlook', steps: [
        'Ga naar het tabblad **Beeld** en klik op **Instellingen weergeven**.',
        'Kies **Accounts** en dan **Automatische antwoorden**.',
        'Zet de schakelaar **Automatische antwoorden** aan.',
        'Kies **Alleen antwoorden verzenden tijdens een bepaalde periode** en vul het begin en einde in.',
        'Typ je bericht. Bij een werkaccount kies je ook of mensen buiten je organisatie een antwoord krijgen.',
        'Klik op **Opslaan**.',
      ] },
      { title: 'Klassieke Outlook', steps: [
        'Klik op **Bestand** en dan op **Automatische antwoorden**.',
        'Kies **Automatische antwoorden verzenden** en stel een begin- en einddatum in.',
        'Typ je bericht bij **Binnen mijn organisatie** en bij **Buiten mijn organisatie**.',
        'Klik op **OK**.',
      ] },
    ],
    faq: [
      ['Wat zet ik in het bericht?', 'Tot wanneer je weg bent en wie intussen kan helpen. Zet er voor mensen buiten je bedrijf geen reisplannen of privégegevens in.'],
      ['Ik zie Automatische antwoorden niet staan. Hoe komt dat?', 'Het werkt niet met Gmail, Yahoo of een ander POP- of IMAP-account in Outlook. Stel het dan in op de website van je mailaanbieder.'],
      ['Moet ik het zelf weer uitzetten?', 'Niet als je een periode hebt ingesteld: dan stopt het vanzelf op de einddatum.'],
    ],
  },
  'outlook-shared-mailbox': {
    need: ['De nieuwe Outlook voor Windows', 'Toegang tot het postvak, gegeven door je beheerder'],
    parts: [
      { title: 'Het postvak openen', steps: [
        'Heeft je beheerder je net toegang gegeven? Sluit Outlook en start het opnieuw. Het postvak verschijnt vaak vanzelf bij je mappen.',
        'Staat het er niet? Klik bij je mappen met de rechtermuisknop op je accountnaam en kies **Gedeelde map of postvak toevoegen**.',
        'Typ de naam of het adres van het postvak, zoals `info@jouwbedrijf.be`, en voeg het toe.',
        'Kijk onder **Gedeeld met mij** en klap de map open.',
      ] },
      { title: 'Versturen vanaf het gedeelde adres', steps: [
        'Maak een nieuwe e-mail.',
        'Zie je geen veld **Van**? Ga naar het tabblad **Opties** en klik op **Van weergeven**.',
        'Klik op **Van** en kies het gedeelde adres. Staat het er niet bij, kies dan **Ander e-mailadres** en typ het.',
        'Schrijf je bericht en klik op **Verzenden**.',
      ] },
    ],
    faq: [
      ['Ik krijg een melding dat ik niet mag versturen. Wat nu?', 'Lezen en versturen zijn twee aparte rechten. Vraag je beheerder om je ook het recht te geven om vanaf dit adres te versturen.'],
      ['Heeft een gedeeld postvak een wachtwoord?', 'Nee, je opent het via je eigen account. Meld je dus niet aan met het gedeelde adres.'],
    ],
  },
  'onedrive-backup': {
    need: ['OneDrive op je pc, aangemeld met je account', 'Genoeg vrije ruimte in OneDrive'],
    parts: [{ steps: [
      'Klik rechtsonder bij de klok op het wolkje van OneDrive. Zie je het niet, klik dan eerst op het pijltje omhoog.',
      'Klik op het tandwiel (**Help en instellingen**) en kies **Instellingen**.',
      'Ga naar het tabblad **Synchroniseren en back-up maken** en klik op **Back-up beheren**.',
      'Zet de mappen aan die je wilt bewaren, zoals Bureaublad, Documenten en Afbeeldingen.',
      'Klik op **Wijzigingen opslaan** en laat je pc aan tot alles is geüpload.',
      'Kijk na op [onedrive.com](https://onedrive.com) of je bestanden er staan.',
    ] }],
    faq: [
      ['Is dit een echte back-up?', 'Het beschermt je tegen een kapotte of gestolen pc. Verwijder je een bestand op je pc, dan verdwijnt het ook uit OneDrive. Je kunt het dan nog een tijd uit de prullenbak halen. Bewaar heel belangrijke bestanden ook op een andere plek.'],
      ['Wat gebeurt er als ik de back-up van een map uitzet?', 'OneDrive vraagt of de bestanden alleen in OneDrive blijven of alleen op je pc. Lees die vraag goed voor je kiest.'],
      ['OneDrive staat niet op mijn pc. Hoe krijg ik het?', 'Met onze tool [OneDrive installeren](/tools/onedrive-install) krijg je een script dat het voor je doet.'],
    ],
  },
  'onedrive-restore': {
    need: ['Een browser', 'Je Microsoft-account, of je werk- of schoolaccount'],
    parts: [
      { title: 'Een verwijderd bestand terugzetten', steps: [
        'Ga naar [onedrive.com](https://onedrive.com) en meld je aan.',
        'Klik links op **Prullenbak**.',
        'Ga op het bestand of de map staan en klik op het rondje dat verschijnt.',
        'Klik op **Herstellen**. Het bestand staat weer op zijn oude plek.',
      ] },
      { title: 'Een oudere versie terugzetten', steps: [
        'Klik op onedrive.com met de rechtermuisknop op het bestand en kies **Versiegeschiedenis**. Met OneDrive op je pc kan dit ook in Verkenner.',
        'Zoek de versie die je wilt en klik op de drie puntjes ernaast.',
        'Klik op **Herstellen**. De huidige versie blijft bewaard in de lijst.',
      ] },
    ],
    faq: [
      ['Hoe lang blijft een verwijderd bestand bewaard?', 'Bij een persoonlijk account 30 dagen. Bij een werk- of schoolaccount 93 dagen, tenzij je beheerder dat heeft aangepast.'],
      ['Het bestand staat niet in de prullenbak. Wat nu?', 'Heeft iemand anders het met je gedeeld, dan staat het in de prullenbak van die persoon. Kijk ook in de Prullenbak van Windows zelf.'],
    ],
  },
  'onedrive-share': {
    need: ['Een bestand of map in OneDrive van je werk of school', 'Het e-mailadres van wie het moet krijgen'],
    parts: [
      { title: 'Delen', steps: [
        'Meld je aan bij OneDrive, kies het bestand of de map en klik op **Delen**.',
        'Vul bij **Personen toevoegen** de naam of het e-mailadres in. Zo kan alleen die persoon erbij.',
        'Kies wat de ander mag: **Kan weergeven** om te lezen of **Kan bewerken** om te wijzigen.',
        'Klik op **Delen**, of kopieer de koppeling en plak ze in je eigen mail.',
      ] },
      { title: 'Stoppen met delen', steps: [
        'Kies het bestand en klik weer op **Delen**. Je ziet nu wie erbij kan.',
        'Klik op de **X** naast een naam om die persoon weg te halen.',
        'Heb je extra koppelingen gemaakt? Klik ook daar op de **X** en bevestig met **Koppeling verwijderen**.',
      ] },
    ],
    faq: [
      ['Wat is het verschil met een koppeling voor iedereen?', 'Met zo\'n koppeling kan iedereen die ze krijgt het bestand openen, ook als ze wordt doorgestuurd. Gebruik dat niet voor klantgegevens of facturen.'],
      ['Kan ik een wachtwoord of einddatum instellen?', 'Ja, op een extra koppeling. Stuur het wachtwoord apart, bijvoorbeeld via een berichtje op de telefoon. Je bedrijf kan bepalen welke keuzes je ziet.'],
      ['Werkt het hetzelfde met een persoonlijk account?', 'Je deelt daar ook met **Delen**, maar de schermen kunnen er anders uitzien.'],
    ],
  },
  'teams-meeting': {
    need: ['Microsoft Teams, aangemeld met je werk- of schoolaccount', 'De e-mailadressen van wie erbij moet zijn'],
    parts: [{ steps: [
      'Open Teams en klik links op **Agenda**.',
      'Klik op **Nieuw**, of klik op het uur waarop de vergadering begint.',
      'Geef de vergadering een titel en kies de datum en het uur.',
      'Vul bij **Vereiste deelnemers** de namen in. Typ voor iemand van buiten je bedrijf het volledige e-mailadres.',
      'Kijk of de schakelaar **Teams-vergadering** aan staat. Zonder die schakelaar komt er geen link in de uitnodiging.',
      'Klik op **Verzenden**. Iedereen krijgt een mail met de link.',
    ] }],
    faq: [
      ['Heeft mijn klant ook Teams nodig?', 'Meestal niet: met de link kan iemand ook via de browser meedoen. Je beheerder kan dat beperken.'],
      ['Hoe stuur ik alleen de link door?', 'Open de vergadering in je agenda en kies bovenaan bij het delen om de deelnamelink te kopiëren. Plak hem in een chat of mail.'],
      ['Hoe test ik vooraf mijn camera en microfoon?', 'Met onze [webcam- en audiotest](/tools/webcam-audio) zie en hoor je meteen of alles werkt.'],
    ],
  },
  'microsoft-365-add-user': {
    need: ['Een account met de rol gebruikers- of licentiebeheerder', 'Een vrije licentie'],
    parts: [{ steps: [
      'Meld je aan op [admin.cloud.microsoft](https://admin.cloud.microsoft).',
      'Ga naar **Gebruikers** > **Actieve gebruikers** en klik op **Een gebruiker toevoegen**. In de vereenvoudigde weergave staat **Gebruiker toevoegen** meteen op de startpagina.',
      'Vul de voornaam, achternaam en gebruikersnaam in, en kies het juiste domein achter de @.',
      'Laat **Automatisch een wachtwoord maken** aan staan, en ook dat de gebruiker het bij de eerste keer moet wijzigen. Klik op **Volgende**.',
      'Kies het land en de licentie, en klik op **Volgende**.',
      'Laat bij **Rollen** alles staan voor een gewone collega. Geef alleen beheerrechten als dat echt nodig is.',
      'Controleer alles en rond af. Geef het tijdelijke wachtwoord persoonlijk of telefonisch door, niet naar het nieuwe postvak.',
    ] }],
    faq: [
      ['Hoe snel werkt het postvak?', 'Aanmelden kan meestal meteen. Het postvak zelf kan wat langer nodig hebben om klaar te staan.'],
      ['Ik heb geen vrije licentie. Wat nu?', 'Koop er eerst een bij in het beheercentrum of via je leverancier. Je kunt de gebruiker ook nu maken en de licentie later geven.'],
      ['Wat doe ik daarna?', 'Laat je collega meteen tweestapsverificatie instellen. Dat staat in [Microsoft Authenticator instellen](/learn/microsoft-authenticator).'],
    ],
  },
  'microsoft-365-shared-mailbox': {
    need: ['Een account met de rol Exchange-beheerder', 'De namen van wie het postvak gaat gebruiken'],
    parts: [{ steps: [
      'Meld je aan op [admin.cloud.microsoft](https://admin.cloud.microsoft).',
      'Ga naar **Teams en groepen** > **Gedeelde postvakken**. Zie je dat niet, klik dan links op **Alles weergeven**.',
      'Klik op **Een gedeeld postvak toevoegen** en geef een naam, zoals "Info". Pas het e-mailadres aan als dat nodig is.',
      'Klik op **Wijzigingen opslaan** en wacht een paar minuten.',
      'Klik onder **Volgende stappen** op **Leden toevoegen aan dit postvak**.',
      'Klik op **Leden toevoegen**, kies je collega\'s en klik op **Toevoegen**.',
      'Laat de leden Outlook opnieuw starten. Het postvak verschijnt dan bij hun mappen.',
    ] }],
    faq: [
      ['Kost een gedeeld postvak een licentie?', 'Meestal niet. Je hebt wel een licentie Exchange Online Plan 2 nodig als het meer dan 50 GB gebruikt, of voor een archief of juridische bewaring. De leden zelf hebben wel een eigen licentie nodig.'],
      ['Kan iemand zich aanmelden met het gedeelde adres?', 'Bij een nieuw gedeeld postvak is aanmelden standaard geblokkeerd. Laat dat zo: iedereen gebruikt zijn eigen account.'],
    ],
  },
  'microsoft-365-spf-dmarc': {
    need: ['Toegang tot de DNS-instellingen van je domein', 'Een lijst van alles wat mail stuurt in jouw naam, zoals je boekhoudprogramma of nieuwsbrief'],
    parts: [
      { title: 'SPF: wie mag mailen in jouw naam', steps: [
        'Zoek je domein op met onze [domein- en e-mailcheck](/tools/domain-check) en kijk of er al een SPF-record is.',
        'Meld je aan waar je DNS staat, meestal bij de verkoper van je domein.',
        'Is er nog geen SPF, maak dan een TXT-record op `@` (het domein zelf). Mail je alleen via Microsoft 365, dan is dit de waarde: `v=spf1 include:spf.protection.outlook.com -all`',
        'Is er al een SPF-record, pas dat dan aan en maak geen tweede. Twee SPF-records op één domein geven een fout.',
        'Stuurt een ander programma ook mail, zet dan zijn `include:` erbij, vóór `-all`. De juiste waarde staat in de hulp van dat programma.',
      ] },
      { title: 'DMARC: wat er met valse mail gebeurt', steps: [
        'Zet eerst [DKIM aan](/learn/microsoft-365-dkim).',
        'Maak een TXT-record op `_dmarc` met deze waarde, en zet er je eigen adres in: `v=DMARC1; p=none; rua=mailto:dmarc@jouwbedrijf.be`',
        'Met `p=none` wordt er nog niets tegengehouden. Je krijgt wel rapporten over wie er in jouw naam mailt. Lees die een paar weken na.',
        'Klopt alles, verander `p=none` dan in `p=quarantine`. Valse mail gaat dan naar de spam. Je kunt met `pct=10` beginnen bij een klein deel.',
        'Gaat dat goed, eindig dan met `p=reject`. Valse mail wordt dan geweigerd.',
      ] },
    ],
    faq: [
      ['Kan mijn mail hierdoor stukgaan?', 'Ja, als je een afzender vergeet. Begin daarom met `p=none` en maak eerst de lijst van alles wat mail verstuurt.'],
      ['Hoe lang duurt het voor het werkt?', 'DNS-wijzigingen zijn soms na enkele minuten zichtbaar en soms pas na 48 uur.'],
      ['Wat is de grens van 10 bij SPF?', 'Een SPF-record mag hoogstens 10 keer andere DNS-records laten opzoeken. Elke `include:` telt mee, ook die erin zitten. Haal weg wat je niet meer gebruikt.'],
    ],
  },
  'microsoft-365-dkim': {
    need: ['Een beheerdersaccount van Microsoft 365', 'Toegang tot de DNS-instellingen van je domein', 'Je domein is al toegevoegd aan Microsoft 365'],
    parts: [{ steps: [
      'Ga naar [security.microsoft.com/authentication](https://security.microsoft.com/authentication) en open het tabblad **DKIM**.',
      'Zet bij je domein de schakelaar aan. Je krijgt een foutmelding met twee CNAME-waarden. Dat hoort zo. Klik op **OK**.',
      'Klik op de rij van je domein, naast de schakelaar. Kopieer rechts onder **CNAME\'s publiceren** de twee waarden en laat dit venster open.',
      'Maak bij je DNS twee CNAME-records. De namen zijn `selector1._domainkey` en `selector2._domainkey`, met de waarden die je net kopieerde.',
      'Wacht een paar minuten. Ga terug naar het venster en zet de schakelaar aan om berichten met DKIM te ondertekenen. Klik op **OK**.',
      'Het is gelukt als de schakelaar op **Ingeschakeld** staat. Krijg je weer een fout, wacht dan wat langer: DNS kan tot 48 uur duren.',
    ] }],
    faq: [
      ['Kan ik de waarden van een ander domein overnemen?', 'Nee. Microsoft maakt ze per domein, en nieuwere domeinen krijgen een andere vorm dan oudere. Gebruik altijd wat in jouw portaal staat.'],
      ['Mijn DNS staat bij Cloudflare. Waar let ik op?', 'Zet de twee records op **DNS only**, dus met het grijze wolkje. Anders mislukt de controle.'],
      ['Moeten het er echt twee zijn?', 'Ja. Microsoft gebruikt er één tegelijk en wisselt later naar de andere om de sleutel te vernieuwen.'],
    ],
  },
  'windows-bitlocker': {
    need: ['Windows 10 of 11', 'Een account met beheerdersrechten om de versleuteling aan te zetten'],
    parts: [
      { title: 'Versleuteling aanzetten', steps: [
        'Open **Instellingen** en ga naar **Privacy en beveiliging** > **Apparaatversleuteling**.',
        'Zet de schakelaar op **Aan**.',
        'Kijk daarna op [aka.ms/myrecoverykey](https://aka.ms/myrecoverykey) of je herstelsleutel bij je Microsoft-account staat. Druk hem af of bewaar hem buiten je pc.',
      ] },
      { title: 'De herstelsleutel vinden als Windows erom vraagt', steps: [
        'Noteer de eerste 8 tekens van de sleutel-id op het blauwe scherm.',
        'Ga op een ander toestel naar [aka.ms/myrecoverykey](https://aka.ms/myrecoverykey) en meld je aan met je Microsoft-account.',
        'Is het een pc van je werk of school? Ga dan naar [aka.ms/aadrecoverykey](https://aka.ms/aadrecoverykey), kies **Apparaten**, klap je pc open en klik op **BitLocker-sleutels weergeven**.',
        'Zoek de sleutel met dezelfde sleutel-id en typ hem over op je pc.',
      ] },
    ],
    faq: [
      ['Apparaatversleuteling staat er niet bij. Hoe komt dat?', 'Je pc ondersteunt het niet, of je bent aangemeld zonder beheerdersrechten. Met Windows Pro kun je BitLocker zelf aanzetten.'],
      ['Ik vind de sleutel nergens. Kan Microsoft helpen?', 'Nee, Microsoft kan een verloren sleutel niet terughalen. Kijk nog op een afdruk, een USB-stick of vraag het aan je IT-afdeling. Anders blijft alleen opnieuw instellen over, en dan ben je je bestanden kwijt.'],
      ['Iemand belt me en vraagt mijn herstelsleutel. Mag dat?', 'Geef hem nooit door aan iemand die jou belt of mailt. Met die sleutel kan iemand je schijf openen.'],
    ],
  },
  'windows-printer': {
    need: ['De printer staat aan', 'Bij een netwerkprinter: printer en pc op hetzelfde netwerk'],
    parts: [{ steps: [
      'Heeft de printer een USB-kabel? Sluit hem aan en zet hem aan. Windows installeert hem meestal vanzelf.',
      'Gebeurt er niets, of is het een netwerkprinter? Open **Instellingen** en ga naar **Bluetooth en apparaten** > **Printers en scanners**.',
      'Kijk of je printer al in de lijst staat. Zo niet, klik dan op **Apparaat toevoegen**.',
      'Wacht tot je printer verschijnt en klik ernaast op **Apparaat toevoegen**.',
      'Staat hij er niet bij? Klik dan naast de melding dat je printer niet in de lijst staat op de knop om hem handmatig toe te voegen, en volg de stappen.',
      'Druk een testpagina af met onze [printertest](/tools/printer-test).',
    ] }],
    faq: [
      ['Windows vindt mijn wifi-printer niet. Wat nu?', 'Kijk op het scherm van de printer of hij met hetzelfde wifi-netwerk verbonden is als je pc. Een gastnetwerk telt als een ander netwerk.'],
      ['Moet ik software van de printermaker installeren?', 'Vaak niet. Doe het alleen als er iets niet werkt, en haal ze dan van de website van de maker zelf.'],
    ],
  },
  'windows-remote-desktop': {
    need: ['Windows 11 Pro op de pc die je wilt overnemen', 'Het wachtwoord van je account op die pc', 'Beide toestellen op hetzelfde netwerk, of een VPN'],
    parts: [
      { title: 'De pc klaarzetten', steps: [
        'Ga naar **Instellingen** > **Systeem** > **Info** en kijk of er bij de editie **Windows 11 Pro** staat.',
        'Ga naar **Instellingen** > **Systeem** > **Extern bureaublad**.',
        'Zet **Extern bureaublad** aan en klik op **Bevestigen**.',
        'Noteer de pc-naam die eronder staat.',
      ] },
      { title: 'Verbinding maken', steps: [
        'Op Windows: zoek op de taakbalk naar **Verbinding met extern bureaublad** en open het.',
        'Op een Mac, iPhone of iPad: installeer **Windows App** uit de App Store. Op Android gebruik je de app van Microsoft uit Google Play.',
        'Vul de pc-naam in, maak verbinding en meld je aan met het account van die pc.',
      ] },
    ],
    faq: [
      ['Werkt het ook met Windows Home?', 'Je kunt vanaf Windows Home wel verbinden met een andere pc, maar een pc met Windows Home kun je zo niet overnemen.'],
      ['Kan ik van buitenshuis verbinden?', 'Doe dat via een VPN. Zet nooit poort 3389 open op je router: daar wordt voortdurend naar gezocht door aanvallers.'],
      ['Hij vindt de pc niet. Wat nu?', 'Kijk of de pc aan staat en niet in slaapstand is, en of beide toestellen op hetzelfde netwerk zitten.'],
    ],
  },
  'windows-reset': {
    need: ['Een back-up van je bestanden', '[Je BitLocker-herstelsleutel](/learn/windows-bitlocker) als de pc versleuteld is', 'Een laptop aan de lader'],
    warn: 'Dit verwijdert altijd je programma\'s en instellingen, en met **Alles verwijderen** ook al je bestanden. Maak eerst een back-up.',
    parts: [{ steps: [
      'Zet je bestanden op een andere plek, bijvoorbeeld [in OneDrive](/learn/onedrive-backup) of op een externe schijf, en kijk na of ze er staan.',
      'Open **Instellingen** en ga naar **Systeem** > **Herstel**.',
      'Klik bij de herstelopties op de knop om de pc opnieuw in te stellen.',
      'Kies **Mijn bestanden behouden** als je de pc zelf blijft gebruiken, of **Alles verwijderen** als je hem weggeeft of verkoopt.',
      'Kies de download uit de cloud voor een verse Windows, of lokaal opnieuw installeren als je internet traag is.',
      'Verkoop je de pc, zet dan bij de extra instellingen het opschonen van de schijf aan. Dat duurt langer, maar je bestanden zijn dan moeilijker terug te halen.',
      'Volg de stappen en laat de pc met rust. Het scherm kan langer dan 15 minuten zwart blijven. Zet hem niet zelf uit.',
    ] }],
    faq: [
      ['Windows start niet meer. Kan het dan ook?', 'Ja, vanuit de herstelomgeving van Windows. Kies daar **Problemen oplossen** en dan de optie om deze pc opnieuw in te stellen.'],
      ['Hoe krijg ik mijn programma\'s snel terug?', 'Vink ze aan in onze tool [Windows-programma\'s installeren](/tools/windows-apps) en installeer ze allemaal tegelijk.'],
    ],
  },
  'gmail-signature': {
    need: ['Een computer met een browser', 'Je Google-account'],
    parts: [{ steps: [
      'Open [Gmail](https://mail.google.com) en klik rechtsboven op het tandwiel.',
      'Klik op **Alle instellingen bekijken**.',
      'Scrol op het tabblad **Algemeen** naar **Handtekening** en maak een nieuwe.',
      'Typ je tekst in het vak. Je kunt hem opmaken en een afbeelding toevoegen.',
      'Kies eronder bij de standaardinstellingen wanneer Gmail de handtekening gebruikt.',
      'Klik helemaal onderaan op **Wijzigingen opslaan**. Dat wordt vaak vergeten.',
    ] }],
    faq: [
      ['Hoe lang mag de handtekening zijn?', 'Hoogstens 10.000 tekens. Afbeeldingen tellen mee.'],
      ['Ik mail vanaf meerdere adressen. Kan elk adres een eigen handtekening hebben?', 'Ja. Kies boven het vak het adres en stel daarvoor de handtekening in.'],
    ],
  },
  'gmail-out-of-office': {
    need: ['Een computer met een browser', 'Je Google-account'],
    parts: [{ steps: [
      'Open [Gmail](https://mail.google.com) en klik rechtsboven op het tandwiel.',
      'Klik op **Alle instellingen bekijken**.',
      'Scrol op het tabblad **Algemeen** naar **Automatisch antwoord**.',
      'Kies **Automatisch antwoord staat aan** en vul de data, het onderwerp en je bericht in.',
      'Wil je alleen mensen antwoorden die je kent? Vink dan onder het bericht aan dat het alleen naar je contacten gaat.',
      'Klik onderaan op **Wijzigingen opslaan**.',
    ] }],
    faq: [
      ['Krijgt iemand bij elke mail een antwoord?', 'Nee, meestal alleen de eerste keer. Mailt iemand na vier dagen nog eens terwijl je weg bent, dan krijgt die persoon het opnieuw.'],
      ['Moet ik het zelf weer uitzetten?', 'Niet als je een laatste dag hebt ingevuld. Anders blijft het aan tot je het uitzet.'],
    ],
  },
  'iphone-mail': {
    need: ['Je e-mailadres en wachtwoord', 'Bij tweestapsverificatie: de app of het toestel waarmee je bevestigt'],
    parts: [
      { title: 'iCloud, Microsoft 365, Gmail of Yahoo', steps: [
        'Open **Instellingen** en tik op **Apps**.',
        'Tik op **Mail** en dan op **Mailaccounts**.',
        'Tik op **Voeg account toe**, vul je e-mailadres in en kies je aanbieder als dat gevraagd wordt. Voor Microsoft 365 is dat **Microsoft Exchange**.',
        'Meld je aan met je wachtwoord en volg de stappen.',
        'Tik op **Volgende**, wacht op de controle en tik op **Bewaar**.',
      ] },
      { title: 'Een andere aanbieder', steps: [
        'Ga ook naar **Instellingen** > **Apps** > **Mail** > **Mailaccounts** en voeg een account toe.',
        'Vul je e-mailadres in, tik op **Volgende** en kies **Voeg andere account toe** en dan **Mail-account**.',
        'Vul je naam, e-mailadres, wachtwoord en een omschrijving in en tik op **Volgende**.',
        'Vindt Mail de instellingen, tik dan op **Gereed**. Anders kies je **IMAP** en vul je de servers in die je van je aanbieder kreeg.',
      ] },
    ],
    faq: [
      ['Ik zie Apps niet in de instellingen staan. Hoe komt dat?', 'Dan heb je een oudere versie van iOS. Scrol in **Instellingen** naar beneden en tik daar meteen op **Mail**.'],
      ['Kies ik IMAP of POP?', 'Bijna altijd IMAP. Dan zie je op al je toestellen dezelfde mail.'],
    ],
  },
  'iphone-backup': {
    need: ['Wifi', 'Genoeg vrije ruimte in iCloud'],
    parts: [{ steps: [
      'Verbind je iPhone of iPad met wifi.',
      'Open **Instellingen**, tik bovenaan op je naam en dan op **iCloud**.',
      'Tik op **iCloud-reservekopie** (soms **Back-up in iCloud**).',
      'Zet de back-up van dit toestel aan. Voortaan gebeurt het vanzelf als het toestel oplaadt, op wifi zit en vergrendeld is.',
      'Tik op **Maak nu back-up** en blijf op wifi tot hij klaar is.',
      'Kijk onder die knop naar de datum en het uur van de laatste back-up.',
    ] }],
    faq: [
      ['Ik heb te weinig iCloud-opslag. Wat nu?', 'Haal oude back-ups van toestellen die je niet meer hebt weg, of neem meer opslag. Je kunt ook een back-up maken op een computer.'],
      ['Hoe zet ik de back-up terug op een nieuw toestel?', 'Kies bij het instellen van het nieuwe toestel om te herstellen vanaf een iCloud-back-up en meld je aan met hetzelfde Apple-account.'],
    ],
  },
  'microsoft-authenticator': {
    need: ['Je telefoon en je computer, naast elkaar', 'De app Microsoft Authenticator uit de App Store of Google Play'],
    parts: [
      { title: 'Werk- of schoolaccount', steps: [
        'Meld je op je computer aan. Vraagt Microsoft om je account te beveiligen, klik dan op **Volgende**. Vraagt het niets, ga dan naar [aka.ms/mysecurityinfo](https://aka.ms/mysecurityinfo) en voeg daar de Authenticator-app toe.',
        'Installeer de app op je telefoon en klik op je computer op **Volgende**.',
        'Open de app, sta meldingen toe, kies om een account toe te voegen en tik op **Werk- of schoolaccount**.',
        'Klik op je computer op **Volgende**. Scan met de app de QR-code op je scherm.',
        'Klik weer op **Volgende**. Je krijgt een testmelding op je telefoon. Keur ze goed.',
      ] },
      { title: 'Persoonlijk Microsoft-account', steps: [
        'Ga op je computer naar [account.microsoft.com/security](https://account.microsoft.com/security) en meld je aan.',
        'Klik op **Beheren hoe ik me aanmeld** en voeg een nieuwe manier toe om je aan te melden.',
        'Kies **Een app gebruiken** en ga door tot je de QR-code ziet.',
        'Tik in de app op het plusje, kies **Persoonlijk account** en scan de QR-code.',
        'Zet op dezelfde pagina ook **Verificatie in twee stappen** aan.',
      ] },
    ],
    faq: [
      ['Ik krijg een melding terwijl ik me niet aanmeld. Wat doe ik?', 'Weiger ze en wijzig meteen je wachtwoord. Iemand anders kent het waarschijnlijk.'],
      ['Ik krijg een nieuwe telefoon. Waar let ik op?', 'Stel de app op je nieuwe telefoon in vóór je de oude wist. Ben je de oude al kwijt, dan kan de beheerder van je werk je helpen.'],
      ['Het scannen lukt niet. Kan het anders?', 'Ja. Kies op je computer de optie dat je de QR-code niet kunt scannen en typ de code over in de app.'],
    ],
  },
  'google-two-step': {
    need: ['Je Google-account en wachtwoord', 'Je telefoon'],
    parts: [
      { title: 'Tweestapsverificatie aanzetten', steps: [
        'Ga naar [myaccount.google.com](https://myaccount.google.com) en klik op **Beveiliging en inloggen**.',
        'Klik onder **Inloggen bij Google** op **Tweestapsverificatie aanzetten**.',
        'Volg de stappen op het scherm. Kies bij voorkeur een melding op je telefoon, een passkey of een app met codes. Een sms is minder veilig.',
      ] },
      { title: 'Back-upcodes bewaren', steps: [
        'Klik op dezelfde pagina op **Tweestapsverificatie**.',
        'Ga naar **Back-upcodes** en klik op **Doorgaan** en **Back-upcodes verkrijgen**.',
        'Druk ze af of schrijf ze op, en bewaar ze niet alleen op je telefoon. Daarmee kom je binnen als je die kwijt bent.',
      ] },
    ],
    faq: [
      ['Moet ik nu altijd een tweede stap doen?', 'Vooral op een nieuw toestel. Op een toestel dat je vertrouwt kun je aangeven dat Google het niet steeds vraagt.'],
      ['Iemand vraagt me een code van Google door te geven. Mag dat?', 'Nooit. Google vraagt je die code niet via telefoon, sms of mail. Wie erom vraagt, wil in je account.'],
      ['Het lukt niet met mijn werkaccount. Hoe komt dat?', 'Bij een account van je werk of school bepaalt de beheerder wat kan. Vraag het daar.'],
    ],
  },
  'bitwarden-import': {
    need: ['Een Bitwarden-account met een sterk hoofdwachtwoord', 'Je eigen computer, geen gedeelde'],
    warn: 'Het bestand uit Chrome of Edge bevat al je wachtwoorden leesbaar. Mail of deel het nooit, en verwijder het meteen na het importeren.',
    parts: [{ steps: [
      'Open de wachtwoordinstellingen van je browser. Typ in de adresbalk van Chrome `chrome://password-manager/settings`, of in Edge `edge://wallet/passwords`.',
      'Zoek de optie om wachtwoorden te exporteren, download het bestand en bewaar het als CSV. Je computer kan om je wachtwoord of pincode vragen.',
      'Open Bitwarden, ga naar al je items en kies **Import** (in het Nederlands **Importeren**).',
      'Kies je eigen kluis, en bij het bestandsformaat Chrome of Edge.',
      'Kies het CSV-bestand en start de import.',
      'Controleer een paar wachtwoorden in Bitwarden.',
      'Verwijder het CSV-bestand en maak ook de prullenbak leeg.',
      'Zet het bewaren van wachtwoorden in je browser uit, zodat ze maar op één plek staan.',
    ] }],
    faq: [
      ['Wat als ik mijn hoofdwachtwoord vergeet?', 'Bitwarden kan het niet voor je opvragen. Schrijf het op en bewaar het op een veilige plek thuis.'],
      ['Moet ik daarna wachtwoorden veranderen?', 'Begin met de wachtwoorden die je op meer plaatsen gebruikt. Geef je mail en je bank als eerste een nieuw, uniek wachtwoord.'],
    ],
  },
  'thunderbird-add-account': {
    need: ['Een recente versie van Thunderbird', 'Je e-mailadres en wachtwoord'],
    parts: [{ steps: [
      'Open Thunderbird. De eerste keer vraagt het meteen om je account. Later klik je op het menu ☰, dan op **Account toevoegen** (vroeger **Nieuwe account**) en op **E-mail**.',
      'Vul je naam en e-mailadres in en klik op **Doorgaan**.',
      'Thunderbird zoekt de instellingen van je aanbieder op. Kloppen ze, klik dan op **Doorgaan**.',
      'Vul je wachtwoord in. Bij sommige aanbieders opent er een pagina in je browser waar je je aanmeldt.',
      'Kies of je ook je adresboek en agenda wilt toevoegen als Thunderbird dat voorstelt.',
      'Klik op **Voltooien**. De eerste keer ophalen kan even duren.',
    ] }],
    faq: [
      ['Kies ik IMAP of POP?', 'Bijna altijd IMAP. Je mail blijft dan op de server staan en je ziet ze ook op je telefoon.'],
      ['Thunderbird vindt de instellingen niet. Wat nu?', 'Stel het handmatig in met de servers en poorten die op de hulppagina van je aanbieder staan.'],
    ],
  },
};

'use client';
import React from 'react';
import Link from 'next/link';
import { ADDRESS, COMPANY, CookieSettings, KVK, LegalPage, Mail, Section } from './LegalPage';

const PRIVACY_TOC = [
  'Wie wij zijn',
  'Waarover dit beleid gaat',
  'Gegevens die we verwerken',
  'Cookies en lokale opslag',
  'Diensten van derden in sommige tools',
  'Waar je gegevens staan',
  'Hoelang we gegevens bewaren',
  'Delen',
  'Beveiliging',
  'Je rechten',
  'Kinderen',
  'Wijzigingen',
  'Contact',
];

export const Privacy = () => (
  <LegalPage
    title="Privacybeleid"
    intro="Wat 127 met je gegevens doet, waarom, en wat jij eraan kunt veranderen."
    testid="privacy-page"
    toc={PRIVACY_TOC}
  >
    <Section n={1} title="Wie wij zijn">
      <p>
        127 (127.be, "de Dienst") is een website van {COMPANY}, {ADDRESS}, Nederland, ingeschreven bij de
        Kamer van Koophandel (KVK) onder nummer {KVK}. {COMPANY} is de verwerkingsverantwoordelijke voor de
        persoonsgegevens in dit beleid, in de zin van de Algemene verordening gegevensbescherming (AVG).
      </p>
      <p>Je bereikt ons via <Mail />. We helpen alleen per e-mail; het adres hierboven is geen bezoekadres.</p>
    </Section>

    <Section n={2} title="Waarover dit beleid gaat">
      <p>
        Dit beleid geldt voor de website 127.be en elke tool erop. Het geldt niet voor andere websites
        waarnaar we linken, zoals koodh.com. Die hebben hun eigen beleid.
      </p>
    </Section>

    <Section n={3} title="Gegevens die we verwerken">
      <h3>Wat je in de tools invult</h3>
      <p>
        De meeste tools werken volledig in je browser. Tekst die je plakt en bestanden die je omzet, verkleint,
        samenvoegt of maakt, worden op je eigen toestel verwerkt en niet naar ons gestuurd. De uitzonderingen
        staan in punt 5, een verlanglijstje dat je maakt en een resultaat dat je zelf in je account bewaart.
      </p>
      <h3>Je account, alleen als je er een maakt</h3>
      <p>
        Je hebt geen account nodig om de tools te gebruiken, wel om tools en resultaten te bewaren. Maak je er een,
        dan bewaren we je voornaam, achternaam, gebruikersnaam en e-mailadres, je wachtwoord (alleen als hash, dus niet leesbaar), de sleutel voor je authenticator-app, je back-upcodes
        (ook als hash) en wanneer je het account maakte en je aanmeldde.
        Een account waarmee je je nooit aanmeldt, wissen we na een week. Daarnaast bewaren we wat je er zelf in zet: je
        profielfoto, je favoriete tools en de resultaten die je bewaart, met wat je daarvoor in de tool invulde. Voor je
        badges tellen we, zolang je aangemeld bent, hoe vaak je elke tool gebruikt en deelt, op hoeveel dagen je een tool
        gebruikte en wanneer dat voor het laatst was. Het aantal badges bepaalt het niveau bij je foto. Wat je in een tool doet, tellen of bewaren we daarbij niet. Je foto,
        resultaten, badges en niveau zijn alleen voor jou zichtbaar op de website. We sturen je geen e-mails. De grondslag is de overeenkomst
        om je account te leveren (artikel 6, lid 1, onder b, AVG). Bewaar geen wachtwoorden of gevoelige gegevens
        van anderen als resultaat.
      </p>
      <h3>Verlanglijstjes</h3>
      <p>
        Maak je een verlanglijstje, dan bewaren we het op onze server: de naam, je wensen, foto's, links en je top 3.
        Iedereen met de link kan het zien. Wie aanduidt een cadeau te geven, kan een naam achterlaten. Die naam zien
        andere bezoekers van de lijst, maar niet de maker op de eigen pagina. Ben je aangemeld, dan hoort de lijst bij
        je account. De grondslag is de overeenkomst om deze tool te leveren (artikel 6, lid 1, onder b, AVG) en, voor
        de naam van een gever, ons gerechtvaardigd belang om dubbele cadeaus te helpen voorkomen (artikel 6, lid 1,
        onder f, AVG).
      </p>
      <h3>Gebruiksstatistieken, alleen met je toestemming</h3>
      <p>
        Als je "Gebruiksstatistieken" toestaat in de cookie-instellingen, stuurt je browser ons gegevens over het
        gebruik: welke pagina's en tools je opent, wat je in de zoekbalk typt, en technische gegevens zoals je
        IP-adres, browser, besturingssysteem, scherm- en venstergrootte, taal en een willekeurige sessiecode. We
        gebruiken dit om te zien welke tools gebruikt worden en om ze te verbeteren. De grondslag is je
        toestemming (artikel 6, lid 1, onder a, AVG). De inhoud van je bestanden en wat je in een tool typt,
        krijgen we op die manier nooit.
      </p>
      <h3>Voorstellen voor tools die je ons stuurt</h3>
      <p>
        Als je een tool voorstelt, krijgen we wat je in het formulier schrijft, samen met je IP-adres, je browser
        en besturingssysteem (zoals je browser die doorgeeft) en het tijdstip. We gebruiken dit om voorstellen te
        lezen en te beantwoorden en om misbruik te voorkomen. De grondslag is ons gerechtvaardigd belang om de
        Dienst te verbeteren en vrij van spam te houden (artikel 6, lid 1, onder f, AVG). Zet geen
        persoonsgegevens van anderen in een voorstel.
      </p>
      <h3>Serverlogs</h3>
      <p>
        Zoals bij elke website bewaren onze servers kort technische gegevens van elk verzoek, zoals het IP-adres,
        het tijdstip en de opgevraagde pagina, om de Dienst veilig en draaiend te houden. De grondslag is ons
        gerechtvaardigd belang bij een werkende en veilige website (artikel 6, lid 1, onder f, AVG).
      </p>
      <p>We verkopen geen gegevens, tonen geen reclame en maken geen profielen om beslissingen over jou te nemen.</p>
    </Section>

    <Section n={4} title="Cookies en lokale opslag">
      <p>We bewaren alleen iets in je browser voor de categorieën die je toestaat:</p>
      <ul>
        <li><strong>Strikt noodzakelijk.</strong> Eén cookie die je cookiekeuze onthoudt. Die staat altijd aan, want anders moeten we het bij elk bezoek opnieuw vragen. Meld je je aan, dan komen er twee cookies bij die je hoogstens 30 dagen aangemeld houden. Wil je een tool of resultaat bewaren voor je aangemeld bent, dan wacht dat in je tabblad tot je dat bent. Maak je een verlanglijstje of kies je er een cadeau uit, dan onthoudt je browser een sleutel, zodat alleen jij dat kunt wijzigen. Zet je in de winter de sneeuw uit, dan onthoudt je browser dat ook.</li>
        <li><strong>Toolbox.</strong> Bewaart bestanden die je verwerkte in je browser (IndexedDB), zodat je ze opnieuw kunt downloaden. Die bestanden verlaten je toestel nooit en worden na 24 uur automatisch gewist. Tools die je vroeger zonder account als favoriet bewaarde, blijven in een cookie staan tot je ze weghaalt of je aanmeldt.</li>
        <li><strong>Gebruiksstatistieken.</strong> Staat de statistieken uit punt 3 toe.</li>
      </ul>
      <p>
        Je kunt je keuze altijd aanpassen via de <CookieSettings>cookie-instellingen</CookieSettings>, ook onderaan elke
        pagina. Als je je toestemming intrekt, verandert dat niets aan wat daarvoor is verwerkt. Weiger je een
        categorie, dan verwijderen we wat daarvoor was opgeslagen.
      </p>
    </Section>

    <Section n={5} title="Diensten van derden in sommige tools">
      <p>Een paar tools hebben een dienst van buitenaf nodig. Gebruik je ze, dan maakt je browser rechtstreeks verbinding met die dienst:</p>
      <ul>
        <li><strong>Speedtest</strong> wisselt testgegevens uit met Cloudflare (speed.cloudflare.com), maar pas nadat je hem start. Cloudflare ziet daarbij je IP-adres. Het resultaat sturen we niet door.</li>
        <li><strong>DNS opzoeken</strong> stuurt het domein dat je opzoekt naar de openbare DNS-dienst van Cloudflare (cloudflare-dns.com).</li>
        <li><strong>Domein en e-mail controleren</strong> stuurt het domein naar diezelfde dienst van Cloudflare. Je browser maakt ook verbinding met de website op dat domein om het certificaat te testen.</li>
        <li><strong>Microsoft 365: tenant en DNS</strong> vraagt aan de aanmelddienst van Microsoft (login.microsoftonline.com) of de tenantnaam en het domein die je invult bestaan, en aan dezelfde dienst van Cloudflare welke DNS-records er zijn. Het adres voor DMARC-rapporten verlaat je browser niet.</li>
        <li><strong>Website testen</strong> stuurt het adres dat je invult naar onze server, die de pagina en haar bestanden ophaalt. De website ziet een bezoek van onze server, niet je IP-adres. Wij bewaren het adres en het resultaat niet, tenzij je het zelf in je account bewaart.</li>
        <li><strong>Website scannen op lekken</strong> stuurt het adres naar onze server, die de website bezoekt. Voor een volledige scan stuurt je browser ook een sleutel mee die hij zelf verzon. Je browser onthoudt die sleutel zodra je de volledige scan kiest, zodat je code blijft werken. Wij bewaren het adres, de sleutel en het resultaat niet, tenzij je het resultaat zelf in je account bewaart.</li>
        <li><strong>WHOIS opzoeken</strong> stuurt het domein dat je opzoekt naar onze server, die het vraagt aan het register van dat domein. Het register ziet je IP-adres niet. Wij bewaren het antwoord hooguit een dag in het geheugen, zonder wie het vroeg. Je browser vraagt daarnaast bij de DNS-dienst van Cloudflare waar de website en mail draaien.</li>
      </ul>
      <p>
        Deze diensten zien ook je IP-adres. Ze verwerken dat volgens hun eigen privacybeleid, en sommige kunnen
        gegevens buiten de Europese Economische Ruimte verwerken. Gebruik deze tools alleen als je dat goedvindt.
        Alle andere tools werken zonder dienst van buitenaf.
      </p>
    </Section>

    <Section n={6} title="Waar je gegevens staan">
      <p>
        De Dienst en de gegevens uit punt 3 staan op servers die {COMPANY} beheert in Nederland, met een
        reservekopie in België. Beide landen liggen in de Europese Unie.
      </p>
    </Section>

    <Section n={7} title="Hoelang we gegevens bewaren">
      <ul>
        <li>Je account en alles erin: tot je het verwijdert. Dat kan altijd zelf op je accountpagina en gebeurt meteen. Een aanmelding vervalt na 30 dagen, een account waarmee je je nooit aanmeldt na een week.</li>
        <li>Een verlanglijstje, met de foto's en de namen van gevers: tot je het verwijdert, of tot een jaar nadat je het laatst opende. Staat het in je account, dan is dat twee jaar.</li>
        <li>Gebruiksstatistieken: hoogstens 12 maanden. Daarna verwijderen we ze of houden we alleen totalen over die niet meer naar een persoon verwijzen.</li>
        <li>Voorstellen voor tools: zolang we ze nodig hebben om het voorstel te bekijken, en hoogstens 24 maanden.</li>
        <li>Serverlogs: hoogstens 30 dagen, tenzij we ze langer nodig hebben om een bepaald beveiligingsincident te onderzoeken.</li>
        <li>Gegevens in je eigen browser: tot je ze verwijdert of de categorie weigert. Voor bestanden is dat 24 uur.</li>
      </ul>
    </Section>

    <Section n={8} title="Delen">
      <p>
        We verkopen of verhuren je gegevens niet. We delen ze alleen als de wet dat eist, of als het nodig is om
        onze rechten of de veiligheid van de Dienst en zijn gebruikers te beschermen.
      </p>
    </Section>

    <Section n={9} title="Beveiliging">
      <p>
        We beschermen de gegevens die we verwerken met passende technische en organisatorische maatregelen, zoals
        versleutelde verbindingen (HTTPS), beperkte toegang tot onze servers en versleutelde reservekopieën. Geen
        enkele methode is helemaal veilig, maar we houden het risico zo klein mogelijk.
      </p>
    </Section>

    <Section n={10} title="Je rechten">
      <p>
        Je hebt het recht om je persoonsgegevens in te zien, te laten verbeteren of te laten verwijderen, de
        verwerking te beperken of er bezwaar tegen te maken, je gegevens over te dragen en je toestemming altijd
        in te trekken. Mail daarvoor naar <Mail />. We antwoorden binnen een maand. Wat in je
        account staat, kun je op je accountpagina zelf downloaden, aanpassen en verwijderen. Heb je geen account, dan kunnen we om details vragen, zoals het tijdstip van je bezoek, om je gegevens te vinden.
      </p>
      <p>
        Je kunt ook een klacht indienen bij een toezichthouder: in Nederland de Autoriteit Persoonsgegevens
        (autoriteitpersoonsgegevens.nl), in België de Gegevensbeschermingsautoriteit
        (gegevensbeschermingsautoriteit.be). We horen het graag eerst zelf, zodat we het kunnen oplossen.
      </p>
    </Section>

    <Section n={11} title="Kinderen">
      <p>
        De Dienst is niet gericht op kinderen jonger dan 16. We verzamelen niet bewust hun persoonsgegevens. Denk
        je dat een kind ons persoonsgegevens stuurde, laat het dan weten. Dan verwijderen we ze.
      </p>
    </Section>

    <Section n={12} title="Wijzigingen">
      <p>
        We kunnen dit beleid aanpassen, bijvoorbeeld als er een tool bij komt die anders werkt. De datum bovenaan
        toont de nieuwste versie. Heeft een wijziging gevolgen voor de toestemming die je gaf, dan vragen we die
        opnieuw.
      </p>
    </Section>

    <Section n={13} title="Contact">
      <p>Vragen over privacy bij 127? Mail naar <Mail />.</p>
    </Section>
  </LegalPage>
);

const TERMS_TOC = [
  'Over deze voorwaarden',
  'De Dienst',
  'De tools gebruiken',
  'Jouw inhoud',
  'Wat niet mag',
  'Resultaten en geen professioneel advies',
  'Beschikbaarheid en wijzigingen',
  'Intellectuele eigendom',
  'Voorstellen',
  'Diensten van derden',
  'Aansprakelijkheid',
  'Wijziging van deze voorwaarden',
  'Toepasselijk recht en geschillen',
  'Overige bepalingen',
  'Contact',
];

export const Terms = () => (
  <LegalPage
    title="Gebruiksvoorwaarden"
    intro="De regels om 127 en zijn tools te gebruiken, in gewone taal."
    testid="terms-page"
    toc={TERMS_TOC}
  >
    <Section n={1} title="Over deze voorwaarden">
      <p>
        Deze voorwaarden gelden voor je gebruik van 127 (127.be, "de Dienst"), een website van {COMPANY},
        {' '}{ADDRESS}, Nederland, KVK {KVK} ("wij", "we"). Door de Dienst te gebruiken ga je akkoord met deze
        voorwaarden. Ga je niet akkoord, gebruik de Dienst dan niet. In ons <Link href="/privacy">privacybeleid</Link> lees
        je hoe we met persoonsgegevens omgaan.
      </p>
    </Section>

    <Section n={2} title="De Dienst">
      <p>
        127 is een gratis verzameling online tools, zoals omzetters, generatoren, opmaaktools, opzoektools en
        tests voor je apparaten. Je hebt geen account nodig om ze te gebruiken en je betaalt er niet voor. Omdat de Dienst gratis
        is, is er geen betaalde overeenkomst tussen jou en ons.
      </p>
      <h3>Je account</h3>
      <p>
        Wil je tools of resultaten bewaren, dan heb je een account nodig. Dat is gratis. Je geeft je voornaam,
        achternaam, een gebruikersnaam en je e-mailadres op en kiest een wachtwoord. De eerste keer dat je je aanmeldt,
        koppel je een authenticator-app en krijg je back-upcodes. Die tweede stap is verplicht.
      </p>
      <ul>
        <li>Vul juiste gegevens in en kies geen gebruikersnaam waarmee je je als iemand anders voordoet.</li>
        <li>Het account is voor jou alleen. Houd je wachtwoord en back-upcodes geheim. Ben je je wachtwoord vergeten, dan heb je een back-upcode en je authenticator-app nodig. Zonder die twee kunnen we je geen toegang meer geven.</li>
        <li>Bewaar geen wachtwoorden of gevoelige gegevens van anderen als resultaat. Je kunt hoogstens 300 resultaten bewaren.</li>
        <li>Badges en niveaus zijn er alleen voor je plezier. Ze zijn geen geld of prijzen waard.</li>
        <li>Je kunt je account altijd zelf verwijderen op je accountpagina. Alles erin wordt dan meteen gewist. Een account waarmee je je nooit aanmeldt, wissen we na een week.</li>
      </ul>
    </Section>

    <Section n={3} title="De tools gebruiken">
      <p>
        Je mag de Dienst privé en voor je werk gebruiken. De meeste tools werken in je browser en verwerken je
        inhoud op je eigen toestel. Bewaar een kopie van belangrijke bestanden voor je ze omzet, verkleint of
        samenvoegt: een tool kan een bestand wijzigen of beschadigen, en wij bewaren geen kopie voor je. Bewaar ook zelf een kopie van resultaten in je account die je niet kunt missen.
      </p>
    </Section>

    <Section n={4} title="Jouw inhoud">
      <p>
        Wat je in de tools invult, blijft van jou. Je bent er zelf verantwoordelijk voor en je bevestigt dat je
        het mag gebruiken en verwerken, bijvoorbeeld dat je de rechten hebt op een bestand dat je omzet.
      </p>
    </Section>

    <Section n={5} title="Wat niet mag">
      <p>Je gaat ermee akkoord dat je het volgende niet doet:</p>
      <ul>
        <li>de Dienst gebruiken voor iets wat verboden is of de rechten van anderen schendt;</li>
        <li>de opzoektools gebruiken om op grote schaal gegevens over mensen te verzamelen, of voor spam of aanvallen;</li>
        <li>de Dienst of de servers erachter overbelasten, verstoren of proberen binnen te dringen;</li>
        <li>de Dienst automatisch uitlezen of kopiëren om hem als je eigen dienst aan te bieden;</li>
        <li>kwetsende, verboden of misleidende inhoud sturen via het formulier voor voorstellen.</li>
      </ul>
      <p>We mogen de toegang blokkeren als iemand zich niet aan deze regels houdt.</p>
    </Section>

    <Section n={6} title="Resultaten en geen professioneel advies">
      <p>
        We doen ons best om de tools juist te maken, maar we kunnen niet garanderen dat elk resultaat klopt,
        volledig is of past bij jouw doel. Controleer resultaten voor je erop vertrouwt, zeker bij beveiliging
        (wachtwoorden, hashes, tokens), netwerken en juridische of financiële zaken. De tools zijn geen
        professioneel advies.
      </p>
    </Section>

    <Section n={7} title="Beschikbaarheid en wijzigingen">
      <p>
        We mogen op elk moment en zonder aankondiging tools wijzigen, toevoegen of weghalen, of met de Dienst
        stoppen. We beloven niet dat de Dienst altijd beschikbaar is of zonder fouten werkt.
      </p>
    </Section>

    <Section n={8} title="Intellectuele eigendom">
      <p>
        De Dienst, het ontwerp, de code, de teksten en de namen en logo's van 127 en Koodh zijn van {COMPANY} of
        zijn licentiegevers. Je mag ze niet kopiëren, hergebruiken of verspreiden zonder onze schriftelijke
        toestemming, behalve waar de wet dat toestaat. Wat je met de tools maakt, is van jou.
      </p>
    </Section>

    <Section n={9} title="Voorstellen">
      <p>
        Als je ons een voorstel stuurt, mogen we het idee vrij gebruiken, zonder je te betalen of je naam te
        noemen. Je hoeft geen voorstellen te sturen en wij hoeven ze niet uit te voeren.
      </p>
    </Section>

    <Section n={10} title="Diensten van derden">
      <p>
        Sommige tools gebruiken een dienst van buitenaf, zoals Speedtest, DNS opzoeken en Domein en e-mail
        controleren (Cloudflare) en WHOIS opzoeken (het register van de extensie). We zijn niet verantwoordelijk voor die diensten,
        hun beschikbaarheid of de gegevens die ze geven. Links naar andere websites zijn er voor het gemak; voor
        de inhoud daarvan zijn we niet verantwoordelijk.
      </p>
      <p>
        De installatiescripts en containerbestanden halen software op bij de makers daarvan. Voor die software gelden
        hun voorwaarden. Lees een script voor je het uitvoert, maak een back-up en gebruik het alleen op toestellen die
        je mag beheren.
      </p>
    </Section>

    <Section n={11} title="Aansprakelijkheid">
      <p>
        De Dienst is gratis en je gebruikt hem zoals hij is. Voor zover de wet het toestaat, zijn we niet
        aansprakelijk voor schade doordat je de Dienst gebruikt of niet kunt gebruiken, ook niet voor verlies van
        gegevens, bestanden of winst, of voor schade doordat je op een resultaat vertrouwt.
      </p>
      <p>
        Deze beperking geldt niet voor schade door opzet of grove nalatigheid van onze kant, of waar dwingend
        recht, zoals het consumentenrecht, haar niet toestaat. Gebruik je de Dienst als consument, dan behoud je
        alle rechten die dwingend recht je geeft.
      </p>
    </Section>

    <Section n={12} title="Wijziging van deze voorwaarden">
      <p>
        We mogen deze voorwaarden aanpassen. De datum bovenaan toont de nieuwste versie. Wijzigingen gelden vanaf
        het moment dat ze hier staan. Blijf je de Dienst daarna gebruiken, dan gelden de nieuwe voorwaarden. Ga
        je niet akkoord, gebruik de Dienst dan niet meer.
      </p>
    </Section>

    <Section n={13} title="Toepasselijk recht en geschillen">
      <p>
        Op deze voorwaarden en het gebruik van de Dienst is Nederlands recht van toepassing. Geschillen gaan naar
        de bevoegde rechter in het arrondissement Oost-Brabant, Nederland. Ben je consument, dan behoud je de
        bescherming van de dwingende regels van het land waar je woont, en mag je ook naar de rechter van je
        woonplaats.
      </p>
    </Section>

    <Section n={14} title="Overige bepalingen">
      <p>
        Blijkt een deel van deze voorwaarden ongeldig, dan geldt de rest nog altijd. Het ongeldige deel wordt
        vervangen door een geldig deel dat zo dicht mogelijk bij de bedoeling ligt. Als we een deel van deze
        voorwaarden niet afdwingen, geven we het recht om dat later te doen niet op.
      </p>
    </Section>

    <Section n={15} title="Contact">
      <p>Vragen over deze voorwaarden? Mail naar <Mail />.</p>
    </Section>
  </LegalPage>
);

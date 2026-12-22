"""What the website test says, as (English, Dutch). 127.be, ascit.koodh.com and koodh.com all show these texts.

{name} is filled in by site_test.py. {count|file|files} becomes "1 file" or "3 files".
"""
import re


def amount(ms: float) -> tuple:
    return ('time', ms)


def size(count: int) -> tuple:
    return ('size', count)


def _write(value, lang: str) -> str:
    if not isinstance(value, tuple):
        return str(value)
    kind, number = value
    if kind == 'time':
        text = f'{number:.0f} ms' if number < 1000 else f'{number / 1000:.1f} s'
    elif number < 1_000_000:
        text = f'{number / 1000:.0f} kB' if number >= 1000 else f'{number} B'
    else:
        text = f'{number / 1_000_000:.1f} MB'
    return text.replace('.', ',') if lang == 'nl' else text


def spoken(text: str, values: dict, lang: str) -> str:
    def fill(match):
        name, one, more = match.groups()
        value = _write(values[name], lang)
        return value if one is None else f'{value} {one if values[name] == 1 else more}'
    return re.sub(r'\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}', fill, text)


# (id, name, what happens in it)
STEPS = [
    ('open', ('Open the website', 'Website openen'), ('Look up the address, follow redirects and read the page.', 'Het adres opzoeken, doorverwijzingen volgen en de pagina lezen.')),
    ('response', ('Response time', 'Reactietijd'), ('Ask for the page seven times, spread out, and take the middle time.', 'De pagina zeven keer verspreid opvragen en de middelste tijd nemen.')),
    ('files', ('Speed and files', 'Snelheid en bestanden'), ('Download everything the page asks for, up to three times, and take the middle time.', 'Alles downloaden wat de pagina opvraagt, tot drie keer, en de middelste tijd nemen.')),
    ('seo', ('Findability', 'Vindbaarheid'), ('Check what search engines get to see.', 'Nakijken wat zoekmachines te zien krijgen.')),
    ('security', ('Security', 'Beveiliging'), ('Check the certificate and the settings the server sends.', 'Het certificaat en de instellingen van de server nakijken.')),
    ('access', ('Mobile and accessible', 'Mobiel en toegankelijk'), ('Check whether everyone can use the page, on a phone too.', 'Nakijken of iedereen de pagina kan gebruiken, ook op een telefoon.')),
]

ELSEWHERE = (
    '{asked} sent our test on to {landed}, for example to ask about cookies. This score is about that page.',
    '{asked} stuurde onze test door naar {landed}, bijvoorbeeld om toestemming voor cookies te vragen. Deze score gaat over die pagina.',
)

NEIGHBOUR = (
    'This website is on the same server as our test. For visitors the response time and loading time are a bit longer.',
    'Deze website staat op dezelfde server als onze test. Voor bezoekers zijn de reactietijd en laadtijd wat langer.',
)

SCRIPTED = (
    'This page is built by scripts in the browser. We test what the server sends, so images, links and texts that appear later do not count.',
    'Deze pagina wordt pas in de browser opgebouwd door scripts. We testen wat de server stuurt, dus afbeeldingen, links en teksten die later verschijnen, tellen niet mee.',
)

ROUND = ('Round {round} of {rounds}', 'Ronde {round} van {rounds}')
CHECKED = ('{count|point|points} checked', '{count|punt|punten} nagekeken')

# (id, share of the score, name)
CATEGORIES = [
    ('speed', 40, ('Speed', 'Snelheid')),
    ('seo', 20, ('Findability', 'Vindbaarheid')),
    ('security', 20, ('Security', 'Beveiliging')),
    ('access', 20, ('Mobile and accessible', 'Mobiel en toegankelijk')),
]

METRICS = [
    ('first', ('Response time', 'Reactietijd')),
    ('loaded', ('Everything loaded', 'Alles geladen')),
    ('size', ('Total size', 'Totale grootte')),
    ('files', ('Files', 'Bestanden')),
]

KINDS = {
    'image': ('Image', 'Afbeelding'),
    'style': ('Style', 'Opmaak'),
    'script': ('Script', 'Script'),
    'font': ('Font', 'Lettertype'),
}

ERRORS = {
    'address': ('This is not the address of a website. Type it like example.com.', 'Dit is geen adres van een website. Typ het zoals voorbeeld.be.'),
    'dns': ('{detail} does not exist, or has no website.', '{detail} bestaat niet of heeft geen website.'),
    'private': ('This address is not on the public internet, so we cannot test it.', 'Dit adres staat niet op het openbare internet, dus we kunnen het niet testen.'),
    'unreachable': ('The website does not answer. Check the address, or try again later.', 'De website antwoordt niet. Kijk het adres na of probeer het later opnieuw.'),
    'slow': ('The website takes too long to answer, so we stopped the test.', 'De website doet er te lang over om te antwoorden. Daarom zijn we gestopt met de test.'),
    'refused': ('The website refuses our test (code {detail}). It probably keeps automatic visitors out, which says nothing about its quality.', 'De website weigert onze test (code {detail}). Waarschijnlijk houdt ze automatische bezoekers tegen. Dat zegt niets over de kwaliteit.'),
    'status': ('This page gives an error (code {detail}), so there is nothing to test.', 'Deze pagina geeft een fout (code {detail}), dus er valt niets te testen.'),
    'no_page': ('This address leads to a file, not to a web page.', 'Dit adres leidt naar een bestand, niet naar een webpagina.'),
    'redirects': ('The website keeps redirecting in a circle.', 'De website blijft in een kringetje doorverwijzen.'),
    'unreadable': ('We cannot read the answer of this website.', 'We kunnen het antwoord van deze website niet lezen.'),
}

# id: (category, weight, title, {finding: text}, how to improve it)
CHECKS = {
    # Speed
    'response': ('speed', 10, ('Response time of the server', 'Reactietijd van de server'),
        {'is': ('The first answer comes after {time}. Below 800 ms is good.', 'Het eerste antwoord komt na {time}. Minder dan 800 ms is goed.')},
        ('Keep ready-made pages in a cache on the server, and ask your host about faster hosting closer to your visitors.', 'Bewaar kant-en-klare pagina’s in een cache op de server en vraag je hoster naar snellere hosting dichter bij je bezoekers.')),
    'loaded': ('speed', 10, ('Time until everything is loaded', 'Tijd tot alles geladen is'),
        {'is': ('The page and its files are in after {time}, over the fast connection of our server.', 'De pagina en haar bestanden zijn binnen na {time}, via de snelle verbinding van onze server.'),
         'slow': ('After 20 seconds {files|file was|files were} still not in.', 'Na 20 seconden {files|bestand was|bestanden waren} nog niet binnen.')},
        ('Load fewer and smaller files. Start with the largest ones in the list of files.', 'Laad minder en kleinere bestanden. Begin met de grootste in de lijst met bestanden.')),
    'weight': ('speed', 6, ('Size of the page', 'Grootte van de pagina'),
        {'is': ('A visitor downloads {size}. Below 1.5 MB is good.', 'Een bezoeker downloadt {size}. Minder dan 1,5 MB is goed.')},
        ('Make images smaller first, then remove scripts you no longer use.', 'Verklein eerst de afbeeldingen en haal daarna scripts weg die je niet meer gebruikt.')),
    'requests': ('speed', 3, ('Number of files', 'Aantal bestanden'),
        {'is': ('The page asks for {count|file|files}. Up to 50 is good.', 'De pagina vraagt {count|bestand|bestanden} op. Tot 50 is goed.')},
        ('Remove plugins and trackers you do not need, and combine small files.', 'Haal plug-ins en trackers weg die je niet nodig hebt en voeg kleine bestanden samen.')),
    'blocking': ('speed', 4, ('Files that hold up the page', 'Bestanden die de pagina ophouden'),
        {'is': ('Before anything shows, the browser waits for {scripts|script|scripts} and {styles|style file|style files}.', 'Voor er iets verschijnt, wacht de browser op {scripts|script|scripts} en {styles|opmaakbestand|opmaakbestanden}.'),
         'none': ('Nothing holds up the page.', 'Niets houdt de pagina op.')},
        ('Give scripts in the head `defer` or `async`, and combine the style files.', 'Geef scripts in de head `defer` of `async` en voeg de opmaakbestanden samen.')),
    'images': ('speed', 5, ('Images', 'Afbeeldingen'),
        {'heavy': ('{count|image is|images are} larger than needed, {size} together. The largest is {name}.', '{count|afbeelding is|afbeeldingen zijn} groter dan nodig, samen {size}. De grootste is {name}.'),
         'ok': ('The images are small enough.', 'De afbeeldingen zijn klein genoeg.'),
         'none': ('The page loads no images right away.', 'De pagina laadt niet meteen afbeeldingen.')},
        ('Save them as WebP or AVIF, no larger than they are shown, and give images further down `loading="lazy"`.', 'Bewaar ze als WebP of AVIF, niet groter dan ze getoond worden, en geef afbeeldingen verder naar onder `loading="lazy"`.')),
    'packing': ('speed', 3, ('Compression', 'Compressie'),
        {'ok': ('Texts are sent compressed.', 'Teksten worden gecomprimeerd verstuurd.'),
         'page': ('The page itself is sent uncompressed.', 'De pagina zelf wordt zonder compressie verstuurd.'),
         'files': ('{count|script or style file is|scripts and style files are} sent uncompressed.', '{count|script of opmaakbestand wordt|scripts en opmaakbestanden worden} zonder compressie verstuurd.')},
        ('Turn on gzip or Brotli on the server. That makes texts three to five times smaller.', 'Zet gzip of Brotli aan op de server. Teksten worden daar drie tot vijf keer kleiner van.')),
    'keeping': ('speed', 3, ('Remembering files', 'Bestanden onthouden'),
        {'ok': ('Browsers remember the files for the next visit.', 'Browsers onthouden de bestanden voor het volgende bezoek.'),
         'short': ('{count} of the {all} files of your own website are not remembered for a week.', '{count} van de {all} bestanden van je eigen website worden geen week onthouden.'),
         'none': ('The page loads no files of its own.', 'De pagina laadt geen eigen bestanden.')},
        ('Send `Cache-Control: max-age=31536000` with files that get a new name when they change.', 'Stuur `Cache-Control: max-age=31536000` mee met bestanden die een nieuwe naam krijgen als ze wijzigen.')),
    'http2': ('speed', 2, ('Modern connection', 'Moderne verbinding'),
        {'ok': ('The server speaks HTTP/2, so files come in side by side.', 'De server spreekt HTTP/2, dus bestanden komen tegelijk binnen.'),
         'old': ('The server only speaks HTTP/1.1.', 'De server spreekt alleen HTTP/1.1.')},
        ('Turn on HTTP/2 on the server, or ask your host.', 'Zet HTTP/2 aan op de server of vraag het je hoster.')),
    'redirects': ('speed', 2, ('Redirects', 'Doorverwijzingen'),
        {'is': ('The address goes through {count|redirect|redirects} before the page opens.', 'Het adres gaat via {count|doorverwijzing|doorverwijzingen} voor de pagina opent.'),
         'none': ('The address opens the page directly.', 'Het adres opent de pagina meteen.')},
        ('Send every old address to the final one in a single step.', 'Stuur elk oud adres in één stap naar het definitieve adres.')),
    'broken': ('speed', 3, ('Missing files', 'Ontbrekende bestanden'),
        {'is': ('{count|file is|files are} missing or broken, such as {name}.', '{count|bestand ontbreekt of is|bestanden ontbreken of zijn} stuk, zoals {name}.'),
         'ok': ('No missing files.', 'Er ontbreken geen bestanden.')},
        ('Put the files back, or remove them from the page.', 'Zet de bestanden terug of haal ze uit de pagina.')),
    # Findability
    'title': ('seo', 5, ('Title', 'Titel'),
        {'is': ('“{title}” ({length} characters).', '‘{title}’ ({length} tekens).'), 'none': ('The page has no title.', 'De pagina heeft geen titel.')},
        ('Write a title of 10 to 65 characters that says what the page is about.', 'Schrijf een titel van 10 tot 65 tekens die zegt waar de pagina over gaat.')),
    'description': ('seo', 4, ('Description', 'Omschrijving'),
        {'is': ('There is a description of {length} characters.', 'Er is een omschrijving van {length} tekens.'), 'none': ('There is no description for search results.', 'Er is geen omschrijving voor in de zoekresultaten.')},
        ('Write a description (meta description) of 50 to 170 characters that makes people want to click.', 'Schrijf een omschrijving (meta description) van 50 tot 170 tekens die uitnodigt om te klikken.')),
    'index': ('seo', 6, ('Allowed in search engines', 'Toegelaten in zoekmachines'),
        {'ok': ('Search engines may show this page.', 'Zoekmachines mogen deze pagina tonen.'),
         'noindex': ('The page asks search engines not to show it (noindex).', 'De pagina vraagt zoekmachines om haar niet te tonen (noindex).'),
         'robots': ('robots.txt closes this page for Google.', 'robots.txt sluit deze pagina af voor Google.')},
        ('Remove that rule if people should find this page.', 'Haal die regel weg als mensen deze pagina moeten vinden.')),
    'h1': ('seo', 3, ('Main heading', 'Hoofdkop'),
        {'one': ('“{text}”', '‘{text}’'), 'none': ('The code of the page has no main heading (h1).', 'De code van de pagina heeft geen hoofdkop (h1).'),
         'more': ('There are {count} main headings (h1).', 'Er zijn {count} hoofdkoppen (h1).')},
        ('Use one h1 that names the subject of the page.', 'Gebruik één h1 die het onderwerp van de pagina noemt.')),
    'content': ('seo', 3, ('Text on the page', 'Tekst op de pagina'),
        {'is': ('The code of the page holds {count|word|words}.', 'De code van de pagina bevat {count|woord|woorden}.')},
        ('Write what you offer in your own words. If the text only appears through scripts, let the server send it along.', 'Schrijf in je eigen woorden wat je aanbiedt. Verschijnt de tekst pas door scripts, laat de server hem dan meesturen.')),
    'canonical': ('seo', 1, ('Main address', 'Hoofdadres'),
        {'ok': ('The page names its main address (canonical).', 'De pagina noemt haar hoofdadres (canonical).'), 'none': ('The page does not name its main address (canonical).', 'De pagina noemt haar hoofdadres niet (canonical).')},
        ('Add a canonical link, so copies of the page count as one.', 'Voeg een canonical-link toe, zodat kopieën van de pagina als één tellen.')),
    'robots': ('seo', 1, ('robots.txt', 'robots.txt'),
        {'ok': ('Found.', 'Gevonden.'), 'none': ('There is no robots.txt.', 'Er is geen robots.txt.')},
        ('Add a robots.txt that points to your sitemap.', 'Voeg een robots.txt toe die naar je sitemap wijst.')),
    'sitemap': ('seo', 2, ('Sitemap', 'Sitemap'),
        {'ok': ('Found.', 'Gevonden.'), 'none': ('We found no sitemap.', 'We vonden geen sitemap.')},
        ('Make a sitemap.xml and submit it in Google Search Console.', 'Maak een sitemap.xml en meld hem aan in Google Search Console.')),
    'social': ('seo', 2, ('Preview when shared', 'Voorbeeld bij delen'),
        {'ok': ('A shared link shows a title, text and image.', 'Een gedeelde link toont een titel, tekst en afbeelding.'), 'none': ('Missing: {names}.', 'Dit ontbreekt: {names}.')},
        ('Add these Open Graph tags, so a link in WhatsApp or on LinkedIn looks good.', 'Voeg deze Open Graph-tags toe, zodat een link in WhatsApp of op LinkedIn er goed uitziet.')),
    'structured': ('seo', 1, ('Structured data', 'Gestructureerde gegevens'),
        {'ok': ('Found.', 'Gevonden.'), 'none': ('There is no structured data (schema.org).', 'Er zijn geen gestructureerde gegevens (schema.org).')},
        ('Describe your organisation or product with schema.org, so search engines can show more about it.', 'Beschrijf je organisatie of product met schema.org, zodat zoekmachines er meer over kunnen tonen.')),
    # Security
    'https': ('security', 8, ('Secure connection', 'Beveiligde verbinding'),
        {'ok': ('The connection is encrypted.', 'De verbinding is versleuteld.'),
         'is': ('The certificate is valid for another {count|day|days}.', 'Het certificaat is nog {count|dag|dagen} geldig.'),
         'none': ('The website works without encryption (http).', 'De website werkt zonder versleuteling (http).'),
         'broken': ('The certificate is not right: {reason}.', 'Het certificaat klopt niet: {reason}.')},
        ('Install a valid certificate that renews itself, for example free from Let’s Encrypt.', 'Installeer een geldig certificaat dat zichzelf verlengt, bijvoorbeeld gratis van Let’s Encrypt.')),
    'to_https': ('security', 4, ('From http to https', 'Van http naar https'),
        {'ok': ('Visitors always end up on the secure version.', 'Bezoekers komen altijd op de beveiligde versie uit.'), 'unknown': ('We cannot check this for a website on our own server.', 'Dit kunnen we niet nakijken bij een website op onze eigen server.'), 'none': ('Who types http:// does not end up on a secure page.', 'Wie http:// typt, komt niet op een beveiligde pagina uit.')},
        ('Redirect every http address to https.', 'Verwijs elk http-adres door naar https.')),
    'mixed': ('security', 3, ('Insecure files', 'Onveilige bestanden'),
        {'ok': ('All files are asked for securely.', 'Alle bestanden worden veilig opgevraagd.'), 'is': ('{count|file is|files are} asked for without encryption.', '{count|bestand wordt|bestanden worden} zonder versleuteling opgevraagd.')},
        ('Change the addresses of these files to https.', 'Verander de adressen van deze bestanden in https.')),
    'hsts': ('security', 2, ('Remember https (HSTS)', 'https onthouden (HSTS)'),
        {'ok': ('Browsers remember that this website only works securely.', 'Browsers onthouden dat deze website alleen beveiligd werkt.'), 'short': ('HSTS is on, but for less than half a year.', 'HSTS staat aan, maar voor minder dan een half jaar.'), 'none': ('HSTS is off.', 'HSTS staat uit.')},
        ('Send `Strict-Transport-Security: max-age=31536000` once everything works over https.', 'Stuur `Strict-Transport-Security: max-age=31536000` mee zodra alles via https werkt.')),
    'csp': ('security', 2, ('Protection against foreign scripts', 'Bescherming tegen vreemde scripts'),
        {'ok': ('A Content-Security-Policy says where scripts may come from.', 'Een Content-Security-Policy zegt waar scripts vandaan mogen komen.'), 'part': ('There is a Content-Security-Policy, but it does not limit scripts.', 'Er is een Content-Security-Policy, maar die beperkt scripts niet.'), 'none': ('There is no Content-Security-Policy.', 'Er is geen Content-Security-Policy.')},
        ('Add a Content-Security-Policy with the sources your website uses. Try it with Report-Only first.', 'Voeg een Content-Security-Policy toe met de bronnen die je website gebruikt. Probeer het eerst met Report-Only.')),
    'frames': ('security', 2, ('Shown inside other websites', 'Tonen in andere websites'),
        {'ok': ('The website says who may show it in a frame.', 'De website zegt wie haar in een frame mag tonen.'), 'none': ('Any website may show this page in a frame, and trick visitors with it.', 'Elke website mag deze pagina in een frame tonen en zo bezoekers misleiden.')},
        ('Send `X-Frame-Options: SAMEORIGIN` or a frame-ancestors rule.', 'Stuur `X-Frame-Options: SAMEORIGIN` of een frame-ancestors-regel mee.')),
    'sniff': ('security', 1, ('Fixed file types', 'Vaste bestandstypes'),
        {'ok': ('Browsers do not guess the type of a file.', 'Browsers raden niet naar het type van een bestand.'), 'none': ('Browsers may guess the type of a file.', 'Browsers mogen raden naar het type van een bestand.')},
        ('Send `X-Content-Type-Options: nosniff`.', 'Stuur `X-Content-Type-Options: nosniff` mee.')),
    'referrer': ('security', 1, ('Privacy when clicking on', 'Privacy bij doorklikken'),
        {'ok': ('The website decides what other websites see of where a visitor came from.', 'De website bepaalt wat andere websites zien van waar een bezoeker vandaan komt.'), 'none': ('There is no Referrer-Policy.', 'Er is geen Referrer-Policy.')},
        ('Send `Referrer-Policy: strict-origin-when-cross-origin`.', 'Stuur `Referrer-Policy: strict-origin-when-cross-origin` mee.')),
    'cookies': ('security', 2, ('Cookies', 'Cookies'),
        {'ok': ('Cookies only travel over a secure connection.', 'Cookies gaan alleen over een beveiligde verbinding.'), 'is': ('Not marked as secure: {names}.', 'Niet als veilig gemarkeerd: {names}.')},
        ('Give these cookies `Secure`, and `HttpOnly` where scripts do not need them.', 'Geef deze cookies `Secure`, en `HttpOnly` als scripts ze niet nodig hebben.')),
    'versions': ('security', 1, ('Version numbers', 'Versienummers'),
        {'ok': ('The server does not tell which versions it runs.', 'De server verklapt niet welke versies erop draaien.'), 'is': ('Everyone can see: {names}.', 'Iedereen kan dit zien: {names}.')},
        ('Hide the version numbers, and keep the software up to date.', 'Verberg de versienummers en houd de software bij.')),
    # Mobile and accessible
    'viewport': ('access', 6, ('Suitable for phones', 'Geschikt voor telefoons'),
        {'ok': ('The page adapts to the width of the screen.', 'De pagina past zich aan de breedte van het scherm aan.'), 'locked': ('The page adapts to the screen, but visitors cannot zoom in.', 'De pagina past zich aan het scherm aan, maar bezoekers kunnen niet inzoomen.'), 'none': ('The page does not adapt to a phone.', 'De pagina past zich niet aan een telefoon aan.')},
        ('Use `width=device-width, initial-scale=1` as viewport, without limits on zooming.', 'Gebruik `width=device-width, initial-scale=1` als viewport, zonder grenzen op het inzoomen.')),
    'lang': ('access', 2, ('Language of the page', 'Taal van de pagina'),
        {'ok': ('The page says it is written in “{lang}”.', 'De pagina zegt dat ze in ‘{lang}’ geschreven is.'), 'none': ('The page does not say which language it is in.', 'De pagina zegt niet in welke taal ze is.')},
        ('Put the language in the html tag, such as `lang="en"`. Screen readers then pronounce it well.', 'Zet de taal in de html-tag, zoals `lang="nl"`. Schermlezers spreken de tekst dan goed uit.')),
    'alt': ('access', 4, ('Descriptions of images', 'Beschrijving van afbeeldingen'),
        {'ok': ('All images have a description, or are marked as decoration.', 'Alle afbeeldingen hebben een beschrijving of zijn als versiering gemarkeerd.'), 'is': ('{count} of the {all} images have no alt text.', '{count} van de {all} afbeeldingen hebben geen alt-tekst.'), 'none': ('There are no images in the code.', 'Er staan geen afbeeldingen in de code.')},
        ('Describe each image in its alt text. Leave the text empty (`alt=""`) for decoration.', 'Beschrijf elke afbeelding in de alt-tekst. Laat die leeg (`alt=""`) bij versiering.')),
    'labels': ('access', 3, ('Fields with a name', 'Velden met een naam'),
        {'ok': ('Every field says what to fill in.', 'Elk veld zegt wat je moet invullen.'), 'is': ('{count} of the {all} fields have no label.', '{count} van de {all} velden hebben geen label.'), 'none': ('There are no fields to fill in.', 'Er zijn geen velden om in te vullen.')},
        ('Give each field a label. A placeholder disappears as soon as you type.', 'Geef elk veld een label. Een placeholder verdwijnt zodra je typt.')),
    'names': ('access', 3, ('Links and buttons with a name', 'Links en knoppen met een naam'),
        {'ok': ('All links and buttons say what they do.', 'Alle links en knoppen zeggen wat ze doen.'), 'is': ('{count|link or button has|links and buttons have} no text.', '{count|link of knop heeft|links en knoppen hebben} geen tekst.')},
        ('Give icons without text an `aria-label`.', 'Geef pictogrammen zonder tekst een `aria-label`.')),
    'headings': ('access', 1, ('Order of the headings', 'Volgorde van de koppen'),
        {'ok': ('The headings follow each other well.', 'De koppen volgen elkaar goed op.'), 'is': ('A level is skipped {count|time|times}.', 'Er wordt {count|keer|keer} een niveau overgeslagen.')},
        ('Go from h2 to h3, not straight to h4. Change the size with styles.', 'Ga van h2 naar h3, niet meteen naar h4. Pas de grootte aan met opmaak.')),
    'icon': ('access', 1, ('Icon in the tab', 'Pictogram in het tabblad'),
        {'ok': ('Found.', 'Gevonden.'), 'none': ('The page names no icon.', 'De pagina noemt geen pictogram.')},
        ('Add a favicon, so people find your tab again.', 'Voeg een favicon toe, zodat mensen je tabblad terugvinden.')),
    'doctype': ('access', 1, ('Modern HTML', 'Moderne HTML'),
        {'ok': ('The page is shown by modern rules.', 'De pagina wordt volgens moderne regels getoond.'), 'none': ('The first line is not `<!doctype html>`, so browsers use old rules.', 'De eerste regel is niet `<!doctype html>`, dus browsers gebruiken oude regels.')},
        ('Start the page with `<!doctype html>`.', 'Begin de pagina met `<!doctype html>`.')),
}

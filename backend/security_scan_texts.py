"""What the security scan says, as (English, Dutch). 127.be, ascit.koodh.com and koodh.com all show these texts. Written like site_test_texts.py, where the checks of both come from."""
from site_test_texts import CHECKS as TEST_CHECKS

# (id, only in the full scan, name, what happens in it)
STEPS = [
    ('open', False, ('Open the website', 'Website openen'), ('Look up the address, follow redirects and read the page.', 'Het adres opzoeken, doorverwijzingen volgen en de pagina lezen.')),
    ('owner', True, ('Is this your website?', 'Is dit jouw website?'), ('Look for your code on the website and in its DNS.', 'Je code zoeken op de website en in de DNS.')),
    ('settings', False, ('Connection and settings', 'Verbinding en instellingen'), ('Check the certificate, the encryption and what the server sends along.', 'Het certificaat, de versleuteling en wat de server meestuurt nakijken.')),
    ('scripts', False, ('Outdated scripts', 'Verouderde scripts'), ('Look for libraries with known security problems.', 'Zoeken naar bibliotheken met bekende beveiligingsproblemen.')),
    ('files', True, ('Open files', 'Openstaande bestanden'), ('Ask for passwords, backups, source code and admin pages that should be closed.', 'Vragen naar wachtwoorden, back-ups, broncode en beheerpagina’s die dicht horen te zijn.')),
    ('leaks', True, ('Leaked keys', 'Gelekte sleutels'), ('Look for secret keys in the page and its scripts.', 'Zoeken naar geheime sleutels in de pagina en haar scripts.')),
    ('ports', True, ('Open ports', 'Open poorten'), ('Try whether databases and remote access can be reached from outside.', 'Proberen of databases en beheer op afstand van buitenaf bereikbaar zijn.')),
]

# From bad to less bad.
LEVELS = {
    'high': ('Urgent', 'Dringend'),
    'medium': ('Important', 'Belangrijk'),
    'low': ('Can be better', 'Kan beter'),
}

ELSEWHERE = (
    '{asked} sent our scan on to {landed}. This result is about that website.',
    '{asked} stuurde onze scan door naar {landed}. Dit resultaat gaat over die website.',
)

ERRORS = {
    'dns_https': ('Proof in the DNS only counts for a website with https and a valid certificate, and {detail} has none. Put the code on the website as a file instead.',
                  'Bewijs in de DNS telt alleen bij een website met https en een geldig certificaat, en dat heeft {detail} niet. Zet de code in plaats daarvan als bestand op de website.'),
    'proof': ('We did not find your code on {detail}. Put it there as described and try again. A change in the DNS can take up to an hour.',
              'We vonden je code niet op {detail}. Zet ze daar zoals beschreven en probeer het opnieuw. Een wijziging in de DNS kan tot een uur duren.'),
    'slow': ('The website takes too long to answer, so we stopped the scan.', 'De website doet er te lang over om te antwoorden. Daarom zijn we gestopt met de scan.'),
}

UNKNOWN = ('The website did not answer all our questions, perhaps because of a firewall. So we cannot say.', 'De website beantwoordde niet al onze vragen, misschien door een firewall. Daarom kunnen we dit niet zeggen.')


def reused(name, level):
    _, _, title, findings, fix = TEST_CHECKS[name]
    return level, title, findings, fix


# id: (level when it is wrong, title, {finding: text}, what to do about it)
CHECKS = {
    'https': reused('https', 'high'),
    'to_https': reused('to_https', 'medium'),
    'mixed': reused('mixed', 'medium'),
    'cookies': reused('cookies', 'medium'),
    'hsts': reused('hsts', 'low'),
    'csp': reused('csp', 'low'),
    'frames': reused('frames', 'low'),
    'sniff': reused('sniff', 'low'),
    'referrer': reused('referrer', 'low'),
    'versions': reused('versions', 'low'),
    'tls': ('medium', ('Old encryption', 'Oude versleuteling'),
        {'ok': ('The server refuses TLS 1.0 and 1.1.', 'De server weigert TLS 1.0 en 1.1.'), 'old': ('The server still accepts TLS 1.0 or 1.1, which are no longer safe.', 'De server aanvaardt nog TLS 1.0 of 1.1, en die zijn niet meer veilig.'),
         'unknown': ('We could not check this.', 'Dit konden we niet nakijken.')},
        ('Only allow TLS 1.2 and 1.3 on the server.', 'Laat op de server alleen TLS 1.2 en 1.3 toe.')),
    'cors': ('high', ('Access from other websites', 'Toegang vanaf andere websites'),
        {'ok': ('Other websites cannot read along with a logged-in visitor.', 'Andere websites kunnen niet meelezen met een ingelogde bezoeker.'),
         'open': ('Any website may read what a logged-in visitor sees here (CORS).', 'Elke website mag lezen wat een ingelogde bezoeker hier ziet (CORS).')},
        ('Name the websites that may do this in `Access-Control-Allow-Origin`, and do not copy whatever asks.', 'Noem in `Access-Control-Allow-Origin` de websites die dit mogen en neem niet zomaar over wie het vraagt.')),
    'libraries': ('medium', ('Outdated scripts', 'Verouderde scripts'),
        {'ok': ('We recognised {count|library|libraries}, without known problems.', 'We herkenden {count|bibliotheek|bibliotheken}, zonder bekende problemen.'),
         'none': ('We recognised no libraries with a version number.', 'We herkenden geen bibliotheken met een versienummer.'),
         'old': ('These versions have known security problems: {names}.', 'Deze versies hebben bekende beveiligingsproblemen: {names}.')},
        ('Update them to the newest version, or remove them if nothing uses them.', 'Werk ze bij naar de nieuwste versie of haal ze weg als niets ze gebruikt.')),
    'config': ('high', ('Passwords and settings', 'Wachtwoorden en instellingen'),
        {'ok': ('We found no open files with passwords or settings.', 'We vonden geen openstaande bestanden met wachtwoorden of instellingen.'), 'unknown': UNKNOWN,
         'found': ('Everyone can download this: {names}. It often holds passwords.', 'Iedereen kan dit downloaden: {names}. Er staan vaak wachtwoorden in.')},
        ('Take it off the website today. Then replace every password and key in it, because someone may have read them already.', 'Haal het vandaag nog van de website. Vervang daarna elk wachtwoord en elke sleutel erin, want iemand kan ze al gelezen hebben.')),
    'code': ('high', ('Source code', 'Broncode'),
        {'ok': ('The history of your source code is closed.', 'De geschiedenis van je broncode is afgesloten.'), 'unknown': UNKNOWN,
         'found': ('The folder of your version control is open: {names}. With it someone can download all your code.', 'De map van je versiebeheer staat open: {names}. Daarmee kan iemand al je code downloaden.')},
        ('Close folders such as `.git` on the server, and replace passwords and keys that were ever in the code.', 'Sluit mappen zoals `.git` af op de server en vervang wachtwoorden en sleutels die ooit in de code stonden.')),
    'backups': ('high', ('Backups', 'Back-ups'),
        {'ok': ('We found no backups under the usual names.', 'We vonden geen back-ups onder de gebruikelijke namen.'), 'unknown': UNKNOWN,
         'found': ('Everyone can download this: {names}.', 'Iedereen kan dit downloaden: {names}.')},
        ('Move backups to a place outside the website. If customer data is in it, find out whether you must report a data breach.', 'Verplaats back-ups naar een plek buiten de website. Staan er klantgegevens in, ga dan na of je een datalek moet melden.')),
    'tools': ('medium', ('Admin and test pages', 'Beheer- en testpagina’s'),
        {'ok': ('We found no open admin or test pages.', 'We vonden geen openstaande beheer- of testpagina’s.'), 'unknown': UNKNOWN,
         'found': ('Everyone can open this: {names}.', 'Iedereen kan dit openen: {names}.')},
        ('Remove test pages, and only allow admin pages from your own IP address or behind a login.', 'Verwijder testpagina’s en laat beheerpagina’s alleen toe vanaf je eigen IP-adres of achter een login.')),
    'listing': ('medium', ('Open folders', 'Open mappen'),
        {'ok': ('The folders we tried do not show what is in them.', 'De mappen die we probeerden, tonen niet wat erin zit.'), 'unknown': UNKNOWN,
         'found': ('Everyone sees which files are in {names}.', 'Iedereen ziet welke bestanden er in {names} zitten.')},
        ('Turn off the file list on the server: `Options -Indexes` in Apache, `autoindex off` in nginx.', 'Zet de bestandslijst uit op de server: `Options -Indexes` in Apache, `autoindex off` in nginx.')),
    'docs': ('low', ('Description of the API', 'Beschrijving van de API'),
        {'ok': ('We found no public description of an API.', 'We vonden geen openbare beschrijving van een API.'), 'unknown': UNKNOWN,
         'found': ('Everyone can read which functions the API has: {names}.', 'Iedereen kan lezen welke functies de API heeft: {names}.')},
        ('Turn it off if the API is only for your own website. Every function must check by itself who may use it.', 'Zet ze uit als de API alleen voor je eigen website is. Elke functie moet zelf nagaan wie ze mag gebruiken.')),
    'users': ('low', ('Usernames in WordPress', 'Gebruikersnamen in WordPress'),
        {'ok': ('We found no public list of usernames.', 'We vonden geen openbare lijst met gebruikersnamen.'), 'unknown': UNKNOWN,
         'found': ('Everyone can read the usernames at {names}. That makes guessing passwords easier.', 'Iedereen kan de gebruikersnamen lezen op {names}. Dat maakt wachtwoorden raden makkelijker.')},
        ('Close this address for visitors who are not logged in, and turn on two-step login.', 'Sluit dit adres af voor wie niet ingelogd is en zet inloggen in twee stappen aan.')),
    'errors': ('medium', ('Error messages', 'Foutmeldingen'),
        {'ok': ('An error page does not tell how the website works inside.', 'Een foutpagina verklapt niet hoe de website er vanbinnen uitziet.'), 'unknown': UNKNOWN,
         'found': ('An error page shows technical details of the code.', 'Een foutpagina toont technische details van de code.')},
        ('Turn off debug mode, and write errors to a log file instead of the page.', 'Zet de debugmodus uit en schrijf fouten naar een logbestand in plaats van naar de pagina.')),
    'keys': ('high', ('Secret keys', 'Geheime sleutels'),
        {'ok': ('We found no secret keys in the page and its scripts.', 'We vonden geen geheime sleutels in de pagina en haar scripts.'),
         'found': ('Everyone can read a secret key: {names}.', 'Iedereen kan een geheime sleutel lezen: {names}.')},
        ('Withdraw the key at that service, make a new one and only use it on your server.', 'Trek de sleutel in bij die dienst, maak een nieuwe en gebruik die alleen op je server.')),
    'maps': ('low', ('Readable source code of scripts', 'Leesbare broncode van scripts'),
        {'ok': ('The scripts do not come with their original source code.', 'De scripts verwijzen niet naar hun originele broncode.'),
         'found': ('{count|script comes|scripts come} with the original source code, such as {names}.', 'Bij {count|script|scripts} staat de originele broncode, zoals {names}.')},
        ('Do not publish source maps (`.map`), unless your code is public anyway.', 'Zet source maps (`.map`) niet online, tenzij je code toch openbaar is.')),
    'ports': ('high', ('Open ports', 'Open poorten'),
        {'ok': ('We cannot reach databases or remote access from outside.', 'Databases en beheer op afstand zijn voor ons niet bereikbaar.'),
         'found': ('Reachable from the internet: {names}.', 'Bereikbaar vanaf het internet: {names}.'),
         'dns': ('To check ports, your code must be on the website as a file. That shows the server is yours too.', 'Om poorten na te kijken, moet je code als bestand op de website staan. Dat toont dat ook de server van jou is.'),
         'neighbour': ('This website is on the same server as our scan, so we cannot see its ports from outside.', 'Deze website staat op dezelfde server als onze scan, dus we kunnen haar poorten niet van buitenaf zien.'),
         'all': ('The server answers on every port, probably because of a firewall. So we cannot say what is open.', 'De server antwoordt op elke poort, waarschijnlijk door een firewall. Daarom kunnen we niet zeggen wat openstaat.'),
         'unknown': ('We could not try all ports.', 'We konden niet alle poorten proberen.')},
        ('Close these ports in the firewall, and only allow them from your own IP address or through a VPN.', 'Sluit deze poorten in de firewall en laat ze alleen toe vanaf je eigen IP-adres of via een VPN.')),
}

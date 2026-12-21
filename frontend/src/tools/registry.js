// Names, descriptions and categories only, so pages can use it without loading the tools.
// The tools themselves are in toolComponents.jsx.
// A tool with `nl` also has a Dutch page under /nl/. `words` are extra words the search finds it by.
export const CATEGORIES = ['Everyday', 'Fun', 'Money & Business', 'Testers', 'Files', 'Media', 'JSON', 'Security & Encoding', 'Text', 'Formatter', 'Developer', 'Web', 'Design', 'Network'];
const CATEGORIES_NL = {
  Everyday: 'Dagelijks', Fun: 'Leuk', 'Money & Business': 'Geld en zaken', Testers: 'Testen', Files: 'Bestanden', Media: 'Audio en video',
  'Security & Encoding': 'Beveiliging en codering', Text: 'Tekst', Formatter: 'Opmaak', Developer: 'Ontwikkelaars', Network: 'Netwerk',
};

export const TOOLS = [
  { id: 'qr-code', name: 'QR Code Generator', description: 'Make a QR code for a link, Wi-Fi network, contact or text. It never expires.', category: 'Everyday', related: ['payment-qr'],
    nl: { name: 'QR-code maken', description: 'Maak een QR-code voor een link, wifi, contact of tekst. Hij vervalt nooit.' }, words: 'qr generator wifi vcard visitekaartje' },
  { id: 'percentage-calculator', name: 'Percentage Calculator', description: 'Work out a percentage, a discount or a rise and fall.', category: 'Everyday',
    nl: { name: 'Procenten berekenen', description: 'Bereken een percentage, een korting of een stijging en daling.' }, words: 'percent procent korting discount rekenmachine' },
  { id: 'date-calculator', name: 'Date & Age Calculator', description: 'Count the days between two dates, add days or work out an age.', category: 'Everyday',
    nl: { name: 'Dagen en leeftijd berekenen', description: 'Tel de dagen tussen twee datums, tel dagen op of bereken een leeftijd.' }, words: 'datum weeknummer week number birthday verjaardag werkdagen' },
  { id: 'timer', name: 'Timer & Stopwatch', description: 'A big countdown with an alarm, and a stopwatch with laps.', category: 'Everyday',
    nl: { name: 'Timer en stopwatch', description: 'Een grote afteller met alarm en een stopwatch met rondetijden.' }, words: 'countdown aftellen pomodoro klok clock kookwekker' },

  { id: 'decision-wheel', name: 'Decision Wheel', description: 'Fill in the choices, spin the wheel and share it with friends.', category: 'Fun',
    nl: { name: 'Rad van keuzes', description: 'Vul de keuzes in, draai aan het rad en deel het met vrienden.' }, words: 'wheel spinner random picker rad van fortuin spinwheel naam kiezen' },
  { id: 'secret-santa', name: 'Secret Santa Generator', description: 'Draw names online. Everyone gets a private link, without accounts or e-mail.', category: 'Fun', related: ['decision-wheel', 'team-maker'],
    nl: { name: 'Lootjes trekken', description: 'Trek online lootjes. Iedereen krijgt een eigen link, zonder account of e-mail.' }, words: 'kerst sinterklaas christmas draw names cadeau secret santa' },
  { id: 'team-maker', name: 'Random Team Maker', description: 'Split a list of names into fair, random teams.', category: 'Fun',
    nl: { name: 'Teams maken', description: 'Verdeel een lijst namen willekeurig in groepen of teams.' }, words: 'groepen groups indelen willekeurig shuffle' },
  { id: 'dice-coin', name: 'Dice, Coin & Random Number', description: 'Roll dice, flip a coin or pick a random number.', category: 'Fun',
    nl: { name: 'Dobbelsteen, kop of munt', description: 'Gooi dobbelstenen, een munt of kies een willekeurig getal.' }, words: 'random number generator willekeurig getal dobbelen kruis of munt d20' },
  { id: 'reaction-test', name: 'Reaction Time Test', description: 'How fast do you click when the colour changes?', category: 'Fun',
    nl: { name: 'Reactietest', description: 'Hoe snel klik jij als de kleur verandert?' }, words: 'reaction speed reactiesnelheid reflex' },
  { id: 'typing-test', name: 'Typing Speed Test', description: 'Measure your words per minute, in English or Dutch.', category: 'Fun', related: ['keyboard-test', 'reaction-test'],
    nl: { name: 'Typetest', description: 'Meet hoeveel woorden je per minuut typt, in het Nederlands of Engels.' }, words: 'wpm typen snelheid blind typen aanslagen' },

  { id: 'payment-qr', name: 'Payment QR Code', description: 'Make a QR code that fills in a bank transfer in a banking app.', category: 'Money & Business', related: ['structured-communication', 'iban-check'],
    nl: { name: 'QR-code voor overschrijving', description: 'Maak een QR-code die een overschrijving invult in een bankapp.' }, words: 'epc sepa betaling iban factuur betalen' },
  { id: 'vat-calculator', name: 'VAT Calculator', description: 'Add or remove VAT with the Belgian and Dutch rates.', category: 'Money & Business',
    nl: { name: 'Btw berekenen', description: 'Reken btw bij of haal btw eraf, met de Belgische en Nederlandse tarieven.' }, words: 'btw tva inclusief exclusief 21 9 6 12' },
  { id: 'iban-check', name: 'IBAN Checker', description: 'Check an account number for typos before you pay.', category: 'Money & Business',
    nl: { name: 'IBAN controleren', description: 'Controleer een rekeningnummer op typfouten voor je betaalt.' }, words: 'rekeningnummer bank account validator' },
  { id: 'structured-communication', name: 'Belgian Structured Communication', description: 'Create or check a +++123/4567/89012+++ payment reference.', category: 'Money & Business',
    nl: { name: 'Gestructureerde mededeling', description: 'Maak of controleer een mededeling als +++123/4567/89012+++.' }, words: 'ogm vcs mededeling factuur belgium reference' },
  { id: 'company-number', name: 'VAT & Company Number Checker', description: 'Check the digits of a Belgian, Dutch or other EU VAT number.', category: 'Money & Business',
    nl: { name: 'Btw-nummer controleren', description: 'Controleer een Belgisch, Nederlands of ander Europees btw-nummer.' }, words: 'ondernemingsnummer kbo btw-id vies validator' },

  { id: 'dead-pixel', name: 'Dead Pixel Detector', description: 'Find dead or stuck pixels with fullscreen colour tests.', category: 'Testers', related: ['refresh-rate'],
    nl: { name: 'Dode pixels testen', description: 'Vind dode of vastzittende pixels met kleuren op het hele scherm.' }, words: 'scherm beeldscherm monitor' },
  { id: 'printer-test', name: 'Printer Tester', description: 'Print colour, alignment and nozzle test patterns.', category: 'Testers',
    nl: { name: 'Printertest', description: 'Print een testpagina voor kleur, uitlijning en verstopte spuitmonden.' }, words: 'testpagina printer afdrukken' },
  { id: 'webcam-audio', name: 'Webcam & Audio Tester', description: 'Preview your webcam and check your microphone level.', category: 'Testers', related: ['speaker-test'],
    nl: { name: 'Webcam en microfoon testen', description: 'Bekijk je webcambeeld en test of je microfoon werkt.' }, words: 'camera micro' },
  { id: 'keyboard-test', name: 'Keyboard Tester', description: 'Press every key and see which ones work.', category: 'Testers', related: ['typing-test'],
    nl: { name: 'Toetsenbord testen', description: 'Druk op elke toets en zie welke werken.' }, words: 'keyboard toets ghosting azerty qwerty key' },
  { id: 'refresh-rate', name: 'Screen Refresh Rate Test', description: 'Measure how many Hz your screen really runs at.', category: 'Testers', related: ['dead-pixel'],
    nl: { name: 'Hz van je scherm testen', description: 'Meet op hoeveel Hz je scherm echt draait.' }, words: 'hertz fps monitor verversingssnelheid 144hz' },
  { id: 'speaker-test', name: 'Speaker & Headphone Test', description: 'Check left and right, and hear a tone from low to high.', category: 'Testers', related: ['webcam-audio'],
    nl: { name: 'Luidsprekers testen', description: 'Test links en rechts en hoor een toon van laag naar hoog.' }, words: 'geluid audio koptelefoon headphones stereo sound frequency' },

  { id: 'image-converter', name: 'Image Converter', description: 'Convert images between PNG, JPG and WEBP.', category: 'Files',
    nl: { name: 'Afbeelding omzetten', description: 'Zet afbeeldingen om tussen PNG, JPG en WEBP.' }, words: 'foto converteren png jpg webp' },
  { id: 'jpg-to-png', name: 'JPG to PNG', description: 'Turn a JPG into a PNG without further loss.', category: 'Files', related: ['image-converter'],
    nl: { name: 'JPG naar PNG', description: 'Zet een JPG om naar PNG, zonder verder kwaliteitsverlies.' }, words: 'convert omzetten jpeg' },
  { id: 'png-to-jpg', name: 'PNG to JPG', description: 'Turn a PNG into a smaller JPG.', category: 'Files', related: ['image-converter'],
    nl: { name: 'PNG naar JPG', description: 'Zet een PNG om naar een kleinere JPG.' }, words: 'convert omzetten screenshot schermafdruk' },
  { id: 'webp-to-jpg', name: 'WEBP to JPG', description: 'Turn a WEBP image into a JPG that opens everywhere.', category: 'Files', related: ['image-converter'],
    nl: { name: 'WEBP naar JPG', description: 'Zet een WEBP-afbeelding om naar JPG, die overal opent.' }, words: 'convert omzetten foto' },
  { id: 'image-compressor', name: 'Image Compressor', description: 'Shrink image file size with quality and resize options.', category: 'Files',
    nl: { name: 'Foto verkleinen', description: 'Maak foto\'s en afbeeldingen kleiner, met kwaliteit en afmeting naar keuze.' }, words: 'afbeelding comprimeren foto kleiner' },
  { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDF files into one.', category: 'Files',
    nl: { name: 'PDF samenvoegen', description: 'Voeg meerdere PDF-bestanden samen tot één.' }, words: 'pdf combineren' },
  { id: 'pdf-compress', name: 'PDF Compressor', description: 'Optimize and shrink PDF files in your browser.', category: 'Files',
    nl: { name: 'PDF verkleinen', description: 'Maak een PDF-bestand kleiner in je browser.' }, words: 'pdf comprimeren' },

  { id: 'audio-converter', name: 'Audio Converter', description: 'Convert audio between MP3, WAV, OGG, AAC, FLAC, M4A.', category: 'Media',
    nl: { name: 'Audio omzetten', description: 'Zet geluid om tussen MP3, WAV, OGG, AAC, FLAC en M4A.' }, words: 'muziek converteren mp3 wav' },
  { id: 'audio-compressor', name: 'Audio Compressor', description: 'Reduce audio file size by choosing a lower bitrate.', category: 'Media',
    nl: { name: 'Audio verkleinen', description: 'Maak een geluidsbestand kleiner met een lagere bitrate.' }, words: 'mp3 comprimeren muziek kleiner' },
  { id: 'video-converter', name: 'Video Converter', description: 'Convert video to MP4, WEBM, MKV or GIF.', category: 'Media',
    nl: { name: 'Video omzetten', description: 'Zet video om naar MP4, WEBM, MKV of GIF.' }, words: 'film converteren mov avi mp4' },
  { id: 'video-compressor', name: 'Video Compressor', description: 'Shrink video size with quality and resolution controls.', category: 'Media',
    nl: { name: 'Video verkleinen', description: 'Maak een video kleiner, met kwaliteit en resolutie naar keuze.' }, words: 'film comprimeren whatsapp mail' },
  { id: 'video-to-gif', name: 'Video to GIF', description: 'Turn a short clip into a moving GIF.', category: 'Media', related: ['video-converter'],
    nl: { name: 'Video naar GIF', description: 'Maak van een kort filmpje een bewegende GIF.' }, words: 'mp4 gif maken animatie' },
  { id: 'mp4-to-mp3', name: 'MP4 to MP3', description: 'Take the sound out of a video and save it as MP3.', category: 'Media', related: ['audio-converter'],
    nl: { name: 'MP4 naar MP3', description: 'Haal het geluid uit een video en bewaar het als MP3.' }, words: 'video audio extract geluid halen' },

  { id: 'json-yaml', name: 'JSON ↔ YAML Converter', description: 'Convert between JSON and YAML instantly, in your browser.', category: 'JSON',
    nl: { name: 'JSON naar YAML en terug', description: 'Zet JSON en YAML in elkaar om, in je browser.' }, words: 'converteren yml' },
  { id: 'json-xml', name: 'JSON ↔ XML Converter', description: 'Convert JSON to XML and back.', category: 'JSON',
    nl: { name: 'JSON naar XML en terug', description: 'Zet JSON om naar XML, of andersom.' }, words: 'converteren' },
  { id: 'csv-json', name: 'CSV ↔ JSON Converter', description: 'Convert CSV data to JSON and back.', category: 'JSON',
    nl: { name: 'CSV naar JSON en terug', description: 'Zet CSV uit Excel om naar JSON, of andersom.' }, words: 'excel converteren tabel' },
  { id: 'json-formatter', name: 'JSON Formatter', description: 'Format, check or shrink JSON.', category: 'JSON',
    nl: { name: 'JSON opmaken', description: 'Maak JSON leesbaar, controleer het of maak het kleiner.' }, words: 'validator beautify pretty print minify' },

  { id: 'jwt-generator', name: 'JWT Generator', description: 'Create signed JSON Web Tokens (HS256/384/512).', category: 'Security & Encoding',
    nl: { name: 'JWT maken', description: 'Maak ondertekende JSON Web Tokens (HS256, HS384, HS512).' }, words: 'token' },
  { id: 'hash-generator', name: 'Hash Generator', description: 'Generate MD5, SHA-1, SHA-256 and SHA-512 hashes.', category: 'Security & Encoding',
    nl: { name: 'Hash berekenen', description: 'Bereken de MD5-, SHA-1-, SHA-256- en SHA-512-hash van een tekst.' }, words: 'checksum md5 sha256' },
  { id: 'password-generator', name: 'Password Generator', description: 'Generate strong random passwords.', category: 'Security & Encoding', related: ['password-strength'],
    nl: { name: 'Wachtwoord maken', description: 'Maak een sterk, willekeurig wachtwoord.' }, words: 'wachtwoord generator' },
  { id: 'password-strength', name: 'Password Strength Checker', description: 'Estimate password entropy and strength.', category: 'Security & Encoding',
    nl: { name: 'Wachtwoord testen', description: 'Kijk hoe sterk een wachtwoord is.' }, words: 'sterkte veilig controleren' },
  { id: 'uuid-generator', name: 'UUID Generator', description: 'Generate RFC 4122 v4 UUIDs.', category: 'Security & Encoding',
    nl: { name: 'UUID maken', description: 'Maak willekeurige UUID’s (versie 4).' }, words: 'guid' },
  { id: 'base64', name: 'Base64 Encoder & Decoder', description: 'Turn text into Base64 and back.', category: 'Security & Encoding',
    nl: { name: 'Base64 coderen en decoderen', description: 'Zet tekst om naar Base64 en terug.' }, words: 'encode decode' },
  { id: 'url-encoder', name: 'URL Encoder & Decoder', description: 'Make text safe for a web address, or read it back.', category: 'Security & Encoding',
    nl: { name: 'URL coderen en decoderen', description: 'Maak tekst veilig voor een webadres, of lees hem terug.' }, words: 'percent encoding uri' },
  { id: 'jwt-decoder', name: 'JWT Decoder', description: 'Read what is in a JSON Web Token and when it expires.', category: 'Security & Encoding',
    nl: { name: 'JWT lezen', description: 'Lees wat er in een JSON Web Token zit en wanneer het vervalt.' }, words: 'token bearer decode' },

  { id: 'case-converter', name: 'Case Converter', description: 'Convert text between camelCase, snake_case, and more.', category: 'Text',
    nl: { name: 'Hoofdletters omzetten', description: 'Zet tekst om naar hoofdletters, kleine letters, camelCase en meer.' }, words: 'kleine letters uppercase lowercase' },
  { id: 'remove-duplicate-lines', name: 'Remove Duplicate Lines', description: 'Remove duplicate lines from text.', category: 'Text',
    nl: { name: 'Dubbele regels verwijderen', description: 'Haal dubbele regels uit een lijst.' }, words: 'dubbels ontdubbelen' },
  { id: 'sort-lines', name: 'Sort Lines', description: 'Sort lines alphabetically or numerically.', category: 'Text',
    nl: { name: 'Lijst sorteren', description: 'Sorteer regels op alfabet of op getal.' }, words: 'alfabetisch volgorde' },
  { id: 'word-counter', name: 'Word & Character Counter', description: 'Count words, characters, lines and reading time.', category: 'Text',
    nl: { name: 'Woorden tellen', description: 'Tel woorden, tekens, regels en leestijd.' }, words: 'karakters tekens teller' },
  { id: 'text-diff', name: 'Text Compare', description: 'See the differences between two texts, word by word.', category: 'Text',
    nl: { name: 'Teksten vergelijken', description: 'Zie woord per woord de verschillen tussen twee teksten.' }, words: 'diff verschil vergelijk' },

  { id: 'sql-formatter', name: 'SQL Formatter', description: 'Beautify and format SQL queries.', category: 'Formatter',
    nl: { name: 'SQL opmaken', description: 'Maak SQL-query’s leesbaar.' }, words: 'beautify query' },
  { id: 'html-formatter', name: 'HTML Formatter', description: 'Format and indent HTML markup.', category: 'Formatter',
    nl: { name: 'HTML opmaken', description: 'Maak HTML leesbaar en spring netjes in.' }, words: 'beautify' },
  { id: 'css-formatter', name: 'CSS Formatter', description: 'Format and beautify CSS.', category: 'Formatter',
    nl: { name: 'CSS opmaken', description: 'Maak CSS leesbaar.' }, words: 'beautify' },
  { id: 'js-formatter', name: 'JavaScript Formatter', description: 'Format and beautify JavaScript code.', category: 'Formatter',
    nl: { name: 'JavaScript opmaken', description: 'Maak JavaScript leesbaar.' }, words: 'beautify js' },

  { id: 'regex-tester', name: 'Regex Tester', description: 'Test regular expressions with live matches.', category: 'Developer',
    nl: { name: 'Regex testen', description: 'Test een reguliere expressie en zie meteen wat ze vindt.' }, words: 'reguliere expressie' },
  { id: 'unix-timestamp', name: 'Unix Timestamp Converter', description: 'Convert between Unix timestamps and dates.', category: 'Developer',
    nl: { name: 'Unix-tijd omrekenen', description: 'Reken een Unix-timestamp om naar een datum en terug.' }, words: 'epoch datum' },
  { id: 'cron-generator', name: 'Cron Expression Generator', description: 'Build and explain cron expressions.', category: 'Developer',
    nl: { name: 'Cron-expressie maken', description: 'Maak een cron-expressie en lees wat ze doet.' }, words: 'crontab taak planner' },

  { id: 'http-status', name: 'HTTP Status Code Lookup', description: 'Look up HTTP status codes and meanings.', category: 'Web',
    nl: { name: 'HTTP-statuscodes', description: 'Zoek op wat een HTTP-statuscode betekent.' }, words: '404 500 foutcode' },
  { id: 'mime-type', name: 'MIME Type Lookup', description: 'Find MIME types for file extensions.', category: 'Web',
    nl: { name: 'MIME-types', description: 'Zoek het MIME-type van een bestandsextensie.' }, words: 'content-type' },
  { id: 'user-agent', name: 'User-Agent Parser', description: 'Parse a User-Agent into browser, OS and device.', category: 'Web',
    nl: { name: 'User-agent lezen', description: 'Zie welke browser, welk systeem en welk toestel erachter zit.' }, words: 'mijn browser' },
  { id: 'dns-lookup', name: 'DNS Lookup', description: 'Resolve DNS records via DNS-over-HTTPS.', category: 'Web', related: ['domain-check'],
    nl: { name: 'DNS opzoeken', description: 'Zoek de DNS-records van een domein op.' }, words: 'dns records mx txt' },
  { id: 'whois-lookup', name: 'WHOIS Lookup', description: 'Look up domain registration via RDAP.', category: 'Web',
    nl: { name: 'WHOIS opzoeken', description: 'Zoek op wanneer een domein geregistreerd is en bij wie.' }, words: 'domein eigenaar registratie vervalt' },
  { id: 'domain-check', name: 'Domain & E-mail Check', description: 'See SPF, DKIM, DMARC, mail servers and certificate of a domain at once.', category: 'Web', related: ['dns-lookup', 'whois-lookup'],
    nl: { name: 'Domein en e-mail controleren', description: 'Zie SPF, DKIM, DMARC, mailservers en certificaat van een domein in één keer.' }, words: 'spf dkim dmarc mx ssl mail spam dns' },

  { id: 'color-palette', name: 'Color Palette Generator', description: 'Generate color palettes and shades.', category: 'Design',
    nl: { name: 'Kleurenpalet maken', description: 'Maak tinten en een tegenkleur bij een kleur.' }, words: 'kleuren hex' },
  { id: 'css-gradient', name: 'CSS Gradient Generator', description: 'Create linear and radial CSS gradients.', category: 'Design',
    nl: { name: 'CSS-verloop maken', description: 'Maak een lineair of radiaal kleurverloop in CSS.' }, words: 'gradient achtergrond' },
  { id: 'box-shadow', name: 'CSS Box Shadow Generator', description: 'Design CSS box shadows visually.', category: 'Design',
    nl: { name: 'CSS-schaduw maken', description: 'Ontwerp een box-shadow en kopieer de CSS.' }, words: 'schaduw' },
  { id: 'border-radius', name: 'CSS Border Radius Generator', description: 'Craft CSS border-radius values visually.', category: 'Design',
    nl: { name: 'Ronde hoeken in CSS', description: 'Stel ronde hoeken in en kopieer de CSS.' }, words: 'border-radius afgeronde' },

  { id: 'ip-calculator', name: 'IP Calculator', description: 'Calculate network, broadcast and host ranges.', category: 'Network',
    nl: { name: 'IP-adres berekenen', description: 'Bereken netwerk, broadcast en hosts bij een IP-adres.' }, words: 'netmasker ipv4' },
  { id: 'subnet-calculator', name: 'CIDR / Subnet Calculator', description: 'Calculate subnets from CIDR notation.', category: 'Network', related: ['ip-calculator', 'dns-lookup', 'domain-check'],
    nl: { name: 'Subnet berekenen', description: 'Bereken een subnet uit een CIDR-notatie.' }, words: 'subnetcalculator netwerk masker' },
  { id: 'port-lookup', name: 'Port Lookup', description: 'Look up common TCP/UDP ports and services.', category: 'Network',
    nl: { name: 'Poorten opzoeken', description: 'Zoek welke dienst bij een TCP- of UDP-poort hoort.' }, words: 'poortnummer firewall' },
];

// Shown in the hero, and as related tools where a category has too few.
export const POPULAR = ['qr-code', 'secret-santa', 'pdf-merge', 'password-generator', 'decision-wheel'];

export const getTool = (id) => TOOLS.find((t) => t.id === id);

/** Name and description in the language of the page. Tools without a Dutch page keep their English text. */
export const toolText = (tool, lang) => (lang === 'nl' && tool.nl) || tool;
export const categoryName = (category, lang) => (lang === 'nl' && CATEGORIES_NL[category]) || category;

/** The page of a tool. In Dutch, a tool without a Dutch page links to the English one. */
export const toolHref = (tool, lang) => `${lang === 'nl' && tool.nl ? '/nl' : ''}/tools/${tool.id}`;

/** Other tools to try: the same category first, then the popular ones. */
export const relatedTools = (tool, lang, n = 4) => {
  const usable = TOOLS.filter((t) => t.id !== tool.id && (lang !== 'nl' || t.nl));
  const own = (tool.related || []).map(getTool).filter((t) => usable.includes(t));
  const same = usable.filter((t) => t.category === tool.category);
  return [...new Set([...own, ...same, ...POPULAR.map(getTool).filter((t) => t.id !== tool.id)])].slice(0, n);
};

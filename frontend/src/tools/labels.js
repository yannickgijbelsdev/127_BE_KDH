// Words many tools use for a field or button. Longer texts are translated in the tool itself, with useT().
const NL = {
  Input: 'Invoer', Output: 'Resultaat', Text: 'Tekst', Domain: 'Domein', 'Output format': 'Formaat', Resolution: 'Resolutie', Format: 'Maak op',
  'Convert audio': 'Zet audio om', 'Compress audio': 'Verklein audio', 'Convert video': 'Zet video om', 'Compress video': 'Verklein video',
  'Bitrate (lower = smaller)': 'Bitrate (lager is kleiner)', 'Quality (CRF — higher = smaller)': 'Compressie (CRF, hoger is kleiner)',
  'Remove duplicates': 'Verwijder dubbele regels', Numeric: 'Op getal', Pattern: 'Patroon', Flags: 'Vlaggen', 'Test string': 'Tekst om te testen',
  'Unix timestamp (seconds)': 'Unix-tijd (seconden)', 'Date/time (ISO, UTC)': 'Datum en tijd (ISO, UTC)', Now: 'Nu', 'Cron expression': 'Cron-expressie',
  'Base color': 'Basiskleur', 'Color 1': 'Kleur 1', 'Color 2': 'Kleur 2', Shades: 'Tinten', Complementary: 'Tegenkleur',
  'Search code or text': 'Zoek op code of tekst', 'File extension': 'Bestandsextensie', 'User-Agent string': 'User-Agent', 'WHOIS Lookup': 'Zoek op',
  'Looking up...': 'Bezig met opzoeken…', 'IP address': 'IP-adres', 'Search port or service': 'Zoek op poort of dienst', Password: 'Wachtwoord',
  Secret: 'Geheime sleutel', Algorithm: 'Algoritme', 'Payload (JSON)': 'Inhoud (JSON)', 'Generate JWT': 'Maak JWT', 'Generate 5 UUIDs': 'Maak 5 UUID’s',
};

export const word = (text, lang) => (lang === 'nl' && NL[text]) || text;

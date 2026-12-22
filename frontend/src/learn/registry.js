// The tutorials of 127 Learn: names, descriptions and groups only, so any page can use them.
// The steps are in nl.js and en.js.
// `tools` are tools of 127 that help with it. `sources` are the official pages the steps were checked against,
// on the date in `checked`. Menus change: look again at the source before changing that date.
// `words` are extra words the search finds it by.
import { localPath } from '../lib/lang.js';

// The order on the page. `admin` groups need an administrator account.
export const GROUPS = [
  { id: 'outlook', name: 'Outlook', nl: 'Outlook' },
  { id: 'onedrive-teams', name: 'OneDrive & Teams', nl: 'OneDrive en Teams' },
  { id: 'm365-admin', name: 'Microsoft 365 for administrators', nl: 'Microsoft 365 voor beheerders' },
  { id: 'windows', name: 'Windows', nl: 'Windows' },
  { id: 'google', name: 'Google & Gmail', nl: 'Google en Gmail' },
  { id: 'phone', name: 'iPhone & iPad', nl: 'iPhone en iPad' },
  { id: 'security', name: 'Passwords & signing in', nl: 'Wachtwoorden en aanmelden' },
  { id: 'other', name: 'Other software', nl: 'Andere software' },
];

const MS = 'https://support.microsoft.com';
const LEARN = 'https://learn.microsoft.com';
const microsoft = (path) => ({ nl: `${MS}/nl-nl/${path}`, en: `${MS}/en-us/${path}` });
const learn = (path) => ({ nl: `${LEARN}/nl-nl/${path}`, en: `${LEARN}/en-us/${path}` });
const google = (path) => ({ nl: `https://support.google.com/${path}?hl=nl&co=GENIE.Platform%3DDesktop`, en: `https://support.google.com/${path}?hl=en&co=GENIE.Platform%3DDesktop` });
const apple = (id) => ({ nl: `https://support.apple.com/nl-nl/${id}`, en: `https://support.apple.com/en-us/${id}` });
const same = (url) => ({ nl: url, en: url });

const CHECKED = '2026-12-22';

export const LESSONS = [
  { id: 'outlook-add-account', group: 'outlook', minutes: 5, checked: CHECKED, words: 'e-mail mailbox postvak imap pop toevoegen instellen',
    name: 'Add an e-mail account to Outlook', description: 'Set up your mailbox in the new or the classic Outlook for Windows.',
    nl: { name: 'E-mailaccount toevoegen aan Outlook', description: 'Stel je postvak in, in de nieuwe of de klassieke Outlook voor Windows.' },
    tools: ['domain-check', 'password-generator'], sources: [microsoft('outlook/getstarted/add-an-email-account-to-outlook-for-windows')] },
  { id: 'outlook-signature', group: 'outlook', minutes: 5, checked: CHECKED, words: 'signature mail ondertekenen footer',
    name: 'Create a signature in Outlook', description: 'Put your name and details under every message by itself.',
    nl: { name: 'Handtekening maken in Outlook', description: 'Zet je naam en gegevens vanzelf onder elke mail.' },
    tools: ['image-resize', 'image-compressor'], sources: [microsoft('outlook/mail/how-to-add-and-change-an-email-signature-in-outlook')] },
  { id: 'outlook-out-of-office', group: 'outlook', minutes: 3, checked: CHECKED, words: 'afwezigheid vakantie automatisch antwoord vacation holiday',
    name: 'Set an out-of-office reply in Outlook', description: 'Let people know you are away, with a start and an end date.',
    nl: { name: 'Afwezigheidsbericht instellen in Outlook', description: 'Laat weten dat je weg bent, met een begin- en einddatum.' },
    tools: ['public-holidays', 'date-calculator'], sources: [microsoft('outlook/mail/how-to-set-up-out-of-office-automatic-replies-in-outlook')] },
  { id: 'outlook-shared-mailbox', group: 'outlook', minutes: 4, checked: CHECKED, words: 'info@ gedeelde mailbox team',
    name: 'Open a shared mailbox in Outlook', description: 'Read a mailbox such as info@ and send from that address.',
    nl: { name: 'Gedeeld postvak openen in Outlook', description: 'Lees een postvak zoals info@ en verstuur vanaf dat adres.' },
    tools: [], sources: [microsoft('outlook/sharing/open-and-use-a-shared-mailbox-in-outlook')] },

  { id: 'onedrive-backup', group: 'onedrive-teams', minutes: 5, checked: CHECKED, words: 'back-up reservekopie cloud synchroniseren sync',
    name: 'Back up your folders with OneDrive', description: 'Keep your Desktop, Documents and Pictures safe in the cloud.',
    nl: { name: 'Back-up van je mappen met OneDrive', description: 'Bewaar Bureaublad, Documenten en Afbeeldingen veilig in de cloud.' },
    tools: ['onedrive-install', 'windows-check'], sources: [microsoft('onedrive/back-up-your-folders-with-onedrive')] },
  { id: 'onedrive-restore', group: 'onedrive-teams', minutes: 3, checked: CHECKED, words: 'verwijderd kwijt prullenbak versie deleted recycle bin version',
    name: 'Get a file back in OneDrive', description: 'Restore a deleted file, or go back to an older version.',
    nl: { name: 'Bestand terughalen in OneDrive', description: 'Zet een verwijderd bestand terug, of ga naar een oudere versie.' },
    tools: [], sources: [microsoft('onedrive/restore-deleted-files-or-folders-in-onedrive'), same(`${MS}/en-gb/office/restore-a-previous-version-of-a-file-stored-in-onedrive-159cad6d-d76e-4981-88ef-de6e96c93893`)] },
  { id: 'onedrive-share', group: 'onedrive-teams', minutes: 4, checked: CHECKED, words: 'link koppeling rechten map sharing',
    name: 'Share a file safely with OneDrive', description: 'Choose who can open or edit it, and stop sharing when it is done.',
    nl: { name: 'Bestand veilig delen met OneDrive', description: 'Kies wie het mag openen of bewerken, en stop met delen als het klaar is.' },
    tools: ['password-generator', 'pdf-compress'], sources: [microsoft('office/share-onedrive-files-and-folders-9fcc2f7d-de0c-4cec-93b0-a82024800c07')] },
  { id: 'teams-meeting', group: 'onedrive-teams', minutes: 4, checked: CHECKED, words: 'videobellen vergadering uitnodigen klant video call',
    name: 'Schedule a Teams meeting', description: 'Plan a meeting and invite people from outside your company too.',
    nl: { name: 'Teams-vergadering plannen', description: 'Plan een vergadering en nodig ook mensen van buiten je bedrijf uit.' },
    tools: ['webcam-audio', 'speaker-test', 'time-zones'], sources: [microsoft('teams/meetings/schedule-a-meeting-in-microsoft-teams')] },

  { id: 'microsoft-365-add-user', group: 'm365-admin', minutes: 5, checked: CHECKED, words: 'collega gebruiker licentie beheercentrum employee license',
    name: 'Add a user to Microsoft 365', description: 'Create an account for a new colleague and assign a licence.',
    nl: { name: 'Gebruiker toevoegen in Microsoft 365', description: 'Maak een account voor een nieuwe collega en geef een licentie.' },
    tools: ['password-generator', 'office-install'], sources: [learn('microsoft-365/admin/add-users/add-users')] },
  { id: 'microsoft-365-shared-mailbox', group: 'm365-admin', minutes: 5, checked: CHECKED, words: 'info@ gedeelde mailbox exchange',
    name: 'Create a shared mailbox in Microsoft 365', description: 'Make an address such as info@ that several people use, usually without an extra licence.',
    nl: { name: 'Gedeeld postvak maken in Microsoft 365', description: 'Maak een adres zoals info@ voor meerdere mensen, meestal zonder extra licentie.' },
    tools: [], sources: [learn('microsoft-365/admin/email/create-a-shared-mailbox')] },
  { id: 'microsoft-365-spf-dmarc', group: 'm365-admin', minutes: 15, checked: CHECKED, words: 'dns txt spam phishing domein spoofing',
    name: 'Set up SPF and DMARC for Microsoft 365', description: 'Two DNS records that make it harder to send mail in your name.',
    nl: { name: 'SPF en DMARC instellen voor Microsoft 365', description: 'Twee DNS-records die het moeilijker maken om in jouw naam te mailen.' },
    tools: ['microsoft-365', 'domain-check', 'dns-lookup'], sources: [learn('defender-office-365/email-authentication-spf-configure'), learn('defender-office-365/email-authentication-dmarc-configure')] },
  { id: 'microsoft-365-dkim', group: 'm365-admin', minutes: 15, checked: CHECKED, words: 'dns cname spam handtekening domein defender',
    name: 'Turn on DKIM in Microsoft 365', description: 'Let Microsoft sign your mail, so others can check it really comes from you.',
    nl: { name: 'DKIM aanzetten in Microsoft 365', description: 'Laat Microsoft je mail ondertekenen, zodat anderen zien dat ze echt van jou komt.' },
    tools: ['microsoft-365', 'domain-check', 'dns-lookup'], sources: [learn('defender-office-365/email-authentication-dkim-configure')] },

  { id: 'windows-bitlocker', group: 'windows', minutes: 5, checked: CHECKED, words: 'herstelsleutel versleuteling encryptie recovery key blauw scherm',
    name: 'Encrypt Windows and find your BitLocker key', description: 'Turn on device encryption, and find the recovery key when Windows asks for it.',
    nl: { name: 'Windows versleutelen en je BitLocker-sleutel vinden', description: 'Zet apparaatversleuteling aan, en vind de herstelsleutel als Windows erom vraagt.' },
    tools: ['windows-check'], sources: [microsoft('windows/security/encryption/device-encryption-in-windows'), microsoft('windows/security/encryption/find-your-bitlocker-recovery-key')] },
  { id: 'windows-printer', group: 'windows', minutes: 5, checked: CHECKED, words: 'printen afdrukken scanner wifi',
    name: 'Add a printer in Windows', description: 'Connect a USB or network printer, also when Windows does not find it.',
    nl: { name: 'Printer toevoegen in Windows', description: 'Sluit een USB- of netwerkprinter aan, ook als Windows hem niet vindt.' },
    tools: ['printer-test'], sources: [microsoft('windows/hardware/printer/add-or-install-a-printer-in-windows')] },
  { id: 'windows-remote-desktop', group: 'windows', minutes: 8, checked: CHECKED, words: 'rdp op afstand overnemen thuiswerken extern bureaublad',
    name: 'Use Remote Desktop in Windows', description: 'Work on your PC from another computer, tablet or phone.',
    nl: { name: 'Extern bureaublad gebruiken in Windows', description: 'Werk op je pc vanaf een andere computer, tablet of telefoon.' },
    tools: ['port-lookup', 'password-generator'], sources: [microsoft('windows/experience/connectivity-networking/how-to-use-remote-desktop')] },
  { id: 'windows-reset', group: 'windows', minutes: 10, checked: CHECKED, words: 'opnieuw installeren herstellen verkopen traag reinstall sell',
    name: 'Reset a Windows PC', description: 'Install Windows again, with or without keeping your files.',
    nl: { name: 'Windows-pc opnieuw instellen', description: 'Installeer Windows opnieuw, met of zonder behoud van je bestanden.' },
    tools: ['windows-apps', 'office-install', 'windows-check'], sources: [microsoft('windows/experience/backup-recovery/reset-your-pc')] },

  { id: 'gmail-signature', group: 'google', minutes: 3, checked: CHECKED, words: 'signature mail ondertekenen',
    name: 'Create a signature in Gmail', description: 'Put your name and details under your messages.',
    nl: { name: 'Handtekening maken in Gmail', description: 'Zet je naam en gegevens onder je mails.' },
    tools: ['image-resize'], sources: [google('mail/answer/8395')] },
  { id: 'gmail-out-of-office', group: 'google', minutes: 3, checked: CHECKED, words: 'afwezigheid vakantie automatisch antwoord vacation responder',
    name: 'Set an out-of-office reply in Gmail', description: 'Send an automatic reply while you are away.',
    nl: { name: 'Afwezigheidsbericht instellen in Gmail', description: 'Stuur een automatisch antwoord terwijl je weg bent.' },
    tools: ['public-holidays'], sources: [google('mail/answer/25922')] },

  { id: 'iphone-mail', group: 'phone', minutes: 4, checked: CHECKED, words: 'exchange outlook imap ipad apple e-mail',
    name: 'Set up e-mail on an iPhone or iPad', description: 'Add Microsoft 365, Gmail or another mailbox to the Mail app.',
    nl: { name: 'E-mail instellen op een iPhone of iPad', description: 'Zet Microsoft 365, Gmail of een ander postvak in de Mail-app.' },
    tools: ['domain-check'], sources: [apple('102619')] },
  { id: 'iphone-backup', group: 'phone', minutes: 3, checked: CHECKED, words: 'back-up reservekopie icloud ipad apple',
    name: 'Back up your iPhone or iPad', description: 'Make a back-up in iCloud now, and let it run by itself from then on.',
    nl: { name: 'Back-up maken van je iPhone of iPad', description: 'Maak nu een back-up in iCloud, en laat het daarna vanzelf gaan.' },
    tools: [], sources: [apple('108366')] },

  { id: 'microsoft-authenticator', group: 'security', minutes: 6, checked: CHECKED, words: 'mfa 2fa tweestapsverificatie two-step app microsoft 365',
    name: 'Set up Microsoft Authenticator', description: 'Protect your Microsoft account with your phone as a second step.',
    nl: { name: 'Microsoft Authenticator instellen', description: 'Beveilig je Microsoft-account met je telefoon als tweede stap.' },
    tools: ['password-generator', 'password-strength'], sources: [microsoft('accounts-billing/work-school/set-up-security-info-from-a-sign-in-page'), microsoft('authenticator/how-to-add-your-accounts-to-microsoft-authenticator')] },
  { id: 'google-two-step', group: 'security', minutes: 6, checked: CHECKED, words: 'mfa 2fa tweestapsverificatie gmail back-upcodes backup codes',
    name: 'Turn on two-step verification at Google', description: 'Secure your Google account, and keep backup codes for when you lose your phone.',
    nl: { name: 'Tweestapsverificatie aanzetten bij Google', description: 'Beveilig je Google-account, met back-upcodes voor als je je telefoon kwijt bent.' },
    tools: ['password-generator', 'password-strength'], sources: [google('accounts/answer/185839'), google('accounts/answer/1187538')] },
  { id: 'bitwarden-import', group: 'security', minutes: 10, checked: CHECKED, words: 'wachtwoordkluis password manager chrome edge export csv',
    name: 'Move passwords from Chrome or Edge to Bitwarden', description: 'Bring your saved passwords to a password manager, and clean up safely.',
    nl: { name: 'Wachtwoorden van Chrome of Edge naar Bitwarden', description: 'Zet je bewaarde wachtwoorden in een wachtwoordkluis, en ruim veilig op.' },
    tools: ['password-generator', 'password-strength'], sources: [same('https://bitwarden.com/help/import-from-chrome/')] },

  { id: 'thunderbird-add-account', group: 'other', minutes: 5, checked: CHECKED, words: 'mozilla e-mail imap mailprogramma',
    name: 'Add an e-mail account to Thunderbird', description: 'Set up your mailbox in the free mail program of Mozilla.',
    nl: { name: 'E-mailaccount toevoegen aan Thunderbird', description: 'Stel je postvak in, in het gratis mailprogramma van Mozilla.' },
    tools: ['domain-check'], sources: [same('https://support.mozilla.org/en-US/kb/account-hub-thunderbird-desktop')] },
];

export const getLesson = (id) => LESSONS.find((l) => l.id === id);
export const lessonText = (lesson, lang) => (lang === 'nl' ? lesson.nl : lesson);
export const groupName = (id, lang) => { const g = GROUPS.find((x) => x.id === id); return lang === 'nl' ? g.nl : g.name; };
/** The start page of 127 Learn. Every link to it goes through here and lessonHref, so it can move to its own address. */
export const learnHref = (lang) => localPath(lang, '/learn');
export const lessonHref = (lesson, lang) => `${learnHref(lang)}/${lesson.id}`;

/** Other tutorials to read next: the same group first, then the ones around it. */
export const relatedLessons = (lesson, n = 3) => {
  const others = LESSONS.filter((l) => l.id !== lesson.id);
  return [...others.filter((l) => l.group === lesson.group), ...others.filter((l) => l.group !== lesson.group)].slice(0, n);
};

/** Tutorials in which a tool helps. */
export const lessonsForTool = (toolId) => LESSONS.filter((l) => l.tools.includes(toolId));

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Every word must appear in the name, description, group or extra words, in English or Dutch. Name hits come first. */
export const searchLessons = (query, lang) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return LESSONS;
  return LESSONS
    .map((l) => {
      const name = norm(lessonText(l, lang).name);
      const hay = norm([l.name, l.description, l.nl.name, l.nl.description, l.words, groupName(l.group, 'en'), groupName(l.group, 'nl')].join(' '));
      return words.every((w) => hay.includes(w)) ? { l, score: words.filter((w) => name.includes(w)).length } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.l);
};

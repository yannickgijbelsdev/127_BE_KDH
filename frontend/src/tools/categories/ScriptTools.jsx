import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useT } from '../../lib/i18n';
import { downloadBlob } from '../fileui';
import { Btn, Choice, CopyBtn, Input, Labeled, Note, Verdict, sub } from '../ui';
import {
  CLOUD_IMAGES, LXC_SYSTEMS, WINDOWS_APPS, dockerInstall, homeAssistantVm, isHostname, isIp, isIpWithMask, isName, isSshKey,
  isTimeZone, isUserName, isWhole, proxmoxCloudVm, proxmoxLxc, proxmoxOnDebian, proxmoxPostInstall, serverSetup, windowsApps,
} from '../logic/scripts';
import {
  CHECKS, OFFICE_APPS, OFFICE_LANGUAGES, OFFICE_PLANS, OFFICE_VERSIONS, isTenantId, officeInstall, officeRemove, oneDriveInstall, oneDriveRemove, windowsCheck,
} from '../logic/windows';
import { PROJECTS, PROJECT_GROUPS, addressOf, arePlayerNames, composeFile, isMinecraftVersion, minecraftFile, portProblems } from '../logic/compose';

const myTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Brussels';

const Check = ({ on, onChange, children, hint, testid }) => (
  <label className="flex items-start gap-3 text-sm text-white cursor-pointer">
    <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} data-testid={testid} className="mt-0.5 w-5 h-5 flex-none" style={{ accentColor: '#ffb224' }} />
    <span>{children}{hint && <span className="block text-xs text-white text-opacity-60 mt-1">{hint}</span>}</span>
  </label>
);

// A .ps1 file starts with a byte order mark: without it Windows PowerShell 5.1 misreads letters such as ë.
/** The file itself: where to run it, what it changes, the full text, and copy or download. */
const FileView = ({ text, name, does, run, where, errors = [], docs = [] }) => {
  const t = useT();
  if (errors.length) {
    return <Verdict state="warn" title={t('Not ready yet', 'Nog niet klaar')} testid="script-errors">{errors.map((e) => <p key={e}>{e}</p>)}</Verdict>;
  }
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4 text-sm text-white" style={sub}>
        <p className="font-semibold">{t('What this does', 'Wat dit doet')}</p>
        <ul className="list-disc pl-5 mt-2 space-y-1 text-white text-opacity-80">{does.filter(Boolean).map((d) => <li key={d}>{d}</li>)}</ul>
        {where && <p className="mt-3 text-white text-opacity-80"><strong className="text-white">{t('Run it on:', 'Uitvoeren op:')}</strong> {where}</p>}
      </div>
      <div className="rounded-xl overflow-hidden" style={sub}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2" style={{ borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <span className="text-sm font-mono text-white">{name}</span>
          <span className="flex gap-2">
            <CopyBtn text={text} testid="script-copy" />
            <button type="button" data-testid="script-download" onClick={() => downloadBlob(new Blob([/\.ps1$/.test(name) ? '\uFEFF' : '', text], { type: 'text/plain' }), name)} className="px-3 py-1.5 rounded-full text-xs text-white flex items-center gap-1.5" style={sub}><Download className="w-3.5 h-3.5" /> Download</button>
          </span>
        </div>
        <pre tabIndex={0} aria-label={name} data-testid="script-text" className="p-4 text-xs sm:text-sm font-mono text-[#cfe1ff] overflow-auto" style={{ maxHeight: 520 }}>{text}</pre>
      </div>
      <div className="rounded-xl p-4 text-sm text-white" style={sub}>
        <p className="font-semibold mb-2">{t('How to run it', 'Zo voer je het uit')}</p>
        {run.map(([label, command]) => (
          <div key={command || label} className="mt-2">
            <p className="text-white text-opacity-80">{label}</p>
            {command && <div className="flex items-start justify-between gap-3 mt-1"><code className="font-mono text-[#cfe1ff] break-all">{command}</code><CopyBtn text={command} /></div>}
          </div>
        ))}
      </div>
      {docs.length > 0 && <Note>{t('Official manual:', 'Officiële handleiding:')} {docs.map(([label, url], i) => <React.Fragment key={url}>{i > 0 && ', '}<a href={url} target="_blank" rel="noopener noreferrer" className="underline">{label}</a></React.Fragment>)}</Note>}
    </div>
  );
};

const useForm = (start) => {
  const [v, setV] = useState(start);
  return [v, (k) => (x) => setV((old) => ({ ...old, [k]: x }))];
};
const useBash = () => {
  const t = useT();
  return (name, sudo) => [
    [t('Save the file on the machine, read it, and start it with:', 'Bewaar het bestand op de machine, lees het en start het met:'), `${sudo ? 'sudo ' : ''}bash ${name}`],
  ];
};
const Text = ({ label, hint, v, set, k, placeholder }) => <Labeled label={label} hint={hint}><Input value={v[k]} onChange={set(k)} placeholder={placeholder} testid={`f-${k}`} /></Labeled>;
const Grid = ({ children }) => <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>;

const PROXMOX_HOST = ['the Proxmox host, in the Shell of the node', 'de Proxmox-host, in de Shell van de node'];

export const ProxmoxPostInstall = () => {
  const t = useT();
  const bash = useBash();
  const [v, set] = useForm({ enterpriseOff: true, freeRepo: true, update: true });
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Check on={v.enterpriseOff} onChange={set('enterpriseOff')} testid="f-enterprise">{t('Switch off the paid sources', 'Zet de betaalde bronnen uit')}</Check>
        <Check on={v.freeRepo} onChange={set('freeRepo')} testid="f-free">{t('Add the free source', 'Voeg de gratis bron toe')}</Check>
        <Check on={v.update} onChange={set('update')} testid="f-update">{t('Install all updates', 'Installeer alle updates')}</Check>
      </div>
      <FileView
        name={t('proxmox-first-steps.sh', 'proxmox-start.sh')} text={proxmoxPostInstall(v, t)} where={t(...PROXMOX_HOST)} run={bash(t('proxmox-first-steps.sh', 'proxmox-start.sh'))}
        docs={[['Package Repositories', 'https://pve.proxmox.com/wiki/Package_Repositories']]}
        errors={v.enterpriseOff || v.freeRepo || v.update ? [] : [t('Choose at least one thing to do.', 'Kies minstens één ding om te doen.')]}
        does={[
          t('Keeps a copy of your package sources in /root.', 'Bewaart een kopie van je pakketbronnen in /root.'),
          v.enterpriseOff && t('Switches off the Proxmox and Ceph sources that give an error without a subscription.', 'Zet de bronnen van Proxmox en Ceph uit die zonder abonnement een foutmelding geven.'),
          v.freeRepo && t('Adds pve-no-subscription, the free source of Proxmox itself.', 'Voegt pve-no-subscription toe, de gratis bron van Proxmox zelf.'),
          v.update && t('Updates everything, after you agree with the list.', 'Werkt alles bij, nadat je akkoord gaat met de lijst.'),
        ]}
      />
    </div>
  );
};

export const ProxmoxOnDebian = () => {
  const t = useT();
  const [v, set] = useForm({ osProber: true });
  return (
    <div className="space-y-5">
      <Check on={v.osProber} onChange={set('osProber')} testid="f-osprober" hint={t('Leave this off if another system is on the same computer.', 'Zet dit uit als er nog een ander systeem op dezelfde computer staat.')}>{t('Remove os-prober', 'Verwijder os-prober')}</Check>
      <FileView
        name={t('proxmox-on-debian.sh', 'proxmox-op-debian.sh')} text={proxmoxOnDebian(v, t)} where={t('a clean Debian 13 with a fixed IP address, as root', 'een verse Debian 13 met een vast IP-adres, als root')}
        docs={[['Install Proxmox VE on Debian 13', 'https://pve.proxmox.com/wiki/Install_Proxmox_VE_on_Debian_13_Trixie']]}
        run={[
          [t('Save the file, read it, and start it:', 'Bewaar het bestand, lees het en start het:'), `bash ${t('proxmox-on-debian.sh', 'proxmox-op-debian.sh')}`],
          [t('Restart when it asks for it:', 'Herstart als het daarom vraagt:'), 'systemctl reboot'],
          [t('Then start it once more. It continues where it was. Your virtual machines need a network bridge (vmbr0), which you make afterwards under System, Network.', 'Start het daarna nog een keer. Het gaat verder waar het gebleven was. Je virtuele machines hebben een netwerkbridge nodig (vmbr0). Die maak je achteraf bij System, Network.')],
        ]}
        does={[
          t('Checks that this is Debian 13 and that the name of the machine points to its own address.', 'Controleert of dit Debian 13 is en of de naam van de machine naar haar eigen adres wijst.'),
          t('Adds the free Proxmox source and checks the key against the published checksum.', 'Voegt de gratis bron van Proxmox toe en controleert de sleutel met de gepubliceerde controlesom.'),
          t('Installs the Proxmox kernel and, after a restart, Proxmox VE itself.', 'Installeert de Proxmox-kernel en na een herstart Proxmox VE zelf.'),
          t('Removes the Debian kernel.', 'Verwijdert de Debian-kernel.'),
        ]}
      />
    </div>
  );
};

const useGuestErrors = () => {
  const t = useT();
  return (v, { disk = true } = {}) => [
    v.id && !isWhole(v.id, 100, 999999999) && t('The number must be 100 or higher, or empty.', 'Het nummer moet 100 of hoger zijn, of leeg.'),
    !isHostname(v.name) && t('The name may only have letters, digits and hyphens.', 'De naam mag alleen letters, cijfers en streepjes bevatten.'),
    !isWhole(v.cores, 1, 128) && t('Fill in a number of cores.', 'Vul een aantal cores in.'),
    !isWhole(v.memory, 128, 1048576) && t('Memory is in MB, at least 128.', 'Geheugen is in MB, minstens 128.'),
    disk && !isWhole(v.disk, 1, 65536) && t('Fill in the disk size in GB.', 'Vul de schijfgrootte in GB in.'),
    !isName(v.storage) && t('Fill in the name of your storage, such as local-lvm.', 'Vul de naam van je opslag in, zoals local-lvm.'),
    !isName(v.bridge) && t('Fill in the name of your network bridge, such as vmbr0.', 'Vul de naam van je netwerkbridge in, zoals vmbr0.'),
  ].filter(Boolean);
};
const GuestFields = ({ v, set, disk = true }) => {
  const t = useT();
  return (
    <Grid>
      <Text v={v} set={set} k="name" label={t('Name', 'Naam')} />
      <Text v={v} set={set} k="id" label={t('Number (ID)', 'Nummer (ID)')} placeholder={t('empty: first free one', 'leeg: eerste vrije')} />
      <Text v={v} set={set} k="cores" label="Cores" />
      <Text v={v} set={set} k="memory" label={t('Memory in MB', 'Geheugen in MB')} />
      {disk && <Text v={v} set={set} k="disk" label={t('Disk in GB', 'Schijf in GB')} />}
      <Text v={v} set={set} k="storage" label={t('Storage', 'Opslag')} />
      <Text v={v} set={set} k="bridge" label={t('Network bridge', 'Netwerkbridge')} />
    </Grid>
  );
};

export const ProxmoxLxc = () => {
  const t = useT();
  const bash = useBash();
  const guestErrors = useGuestErrors();
  const [v, set] = useForm({ name: 'project', id: '', system: 'debian-13-standard', cores: '2', memory: '1024', disk: '8', storage: 'local-lvm', bridge: 'vmbr0', ip: '', gateway: '', docker: false });
  const errors = [
    ...guestErrors(v),
    v.ip && !isIpWithMask(v.ip) && t('Write the address with its mask, such as 192.168.1.50/24.', 'Schrijf het adres met zijn masker, zoals 192.168.1.50/24.'),
    v.ip && !isIp(v.gateway) && t('Fill in the gateway, usually the address of your router.', 'Vul de gateway in, meestal het adres van je router.'),
  ].filter(Boolean);
  return (
    <div className="space-y-5">
      <Choice label={t('System', 'Systeem')} value={v.system} onChange={set('system')} options={LXC_SYSTEMS} testid="f-system" />
      <GuestFields v={v} set={set} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Text v={v} set={set} k="ip" label={t('Fixed IP address', 'Vast IP-adres')} placeholder={t('empty: from the router', 'leeg: van de router')} />
        {v.ip && <Text v={v} set={set} k="gateway" label="Gateway" placeholder="192.168.1.1" />}
      </div>
      <Check on={v.docker} onChange={set('docker')} testid="f-docker" hint={t('Works, but a virtual machine keeps Docker better apart from your host.', 'Dat werkt, maar een virtuele machine houdt Docker beter gescheiden van je host.')}>{t('I want to run Docker in it', 'Ik wil er Docker in draaien')}</Check>
      <FileView
        name={`lxc-${v.name}.sh`} text={errors.length ? '' : proxmoxLxc(v, t)} errors={errors} where={t(...PROXMOX_HOST)} run={bash(`lxc-${v.name}.sh`)}
        docs={[['Linux Container', 'https://pve.proxmox.com/wiki/Linux_Container']]}
        does={[
          t('Downloads the newest template from Proxmox, if you do not have it yet.', 'Downloadt de nieuwste template van Proxmox, als je die nog niet hebt.'),
          t('Makes an unprivileged container and starts it. It also starts along with the host.', 'Maakt een unprivileged container en start die. Hij start ook mee op met de host.'),
          t('Changes nothing about your other machines.', 'Verandert niets aan je andere machines.'),
        ]}
      />
    </div>
  );
};

const KeyField = ({ v, set }) => {
  const t = useT();
  return (
    <Labeled label={t('Your public SSH key', 'Je publieke SSH-sleutel')} hint={t('One line that starts with ssh-ed25519 or ssh-rsa. Make one with "ssh-keygen -t ed25519" and take the file that ends in .pub. It stays in your browser.', 'Eén regel die begint met ssh-ed25519 of ssh-rsa. Maak er een met "ssh-keygen -t ed25519" en neem het bestand dat eindigt op .pub. Hij blijft in je browser.')}>
      <Input value={v.key} onChange={set('key')} testid="f-key" placeholder="ssh-ed25519 AAAA…" />
    </Labeled>
  );
};
const useKeyErrors = () => {
  const t = useT();
  return (v) => [
    !isUserName(v.user) && t('The username may only have lower-case letters, digits, - and _, and cannot be root.', 'De gebruikersnaam mag alleen kleine letters, cijfers, - en _ bevatten, en niet root zijn.'),
    !v.key.trim() ? t('Paste your public SSH key.', 'Plak je publieke SSH-sleutel.')
      : /PRIVATE KEY/.test(v.key) ? t('That is your private key. Never share it. Take the file that ends in .pub.', 'Dat is je privésleutel. Deel die nooit. Neem het bestand dat eindigt op .pub.')
        : !isSshKey(v.key) && t('This does not look like a public SSH key.', 'Dit lijkt geen publieke SSH-sleutel.'),
  ].filter(Boolean);
};

export const ProxmoxCloudVm = () => {
  const t = useT();
  const bash = useBash();
  const guestErrors = useGuestErrors();
  const keyErrors = useKeyErrors();
  const [v, set] = useForm({ image: 'debian-13', name: 'server', id: '', cores: '2', memory: '2048', disk: '20', storage: 'local-lvm', bridge: 'vmbr0', user: t('sysadmin', 'beheer'), key: '', template: false });
  const errors = [...guestErrors(v), v.disk && isWhole(v.disk, 1, 4) && t('Take at least 5 GB of disk.', 'Neem minstens 5 GB schijf.'), ...keyErrors(v)].filter(Boolean);
  return (
    <div className="space-y-5">
      <Choice label={t('System', 'Systeem')} value={v.image} onChange={set('image')} options={Object.entries(CLOUD_IMAGES).map(([k, x]) => [k, x.label])} testid="f-image" />
      <GuestFields v={v} set={set} />
      <Text v={v} set={set} k="user" label={t('Username', 'Gebruikersnaam')} />
      <KeyField v={v} set={set} />
      <Check on={v.template} onChange={set('template')} testid="f-template" hint={t('Handy when you make machines often: you copy it in seconds.', 'Handig als je vaak machines maakt: je kopieert hem in enkele seconden.')}>{t('Make it a template', 'Maak er een template van')}</Check>
      <FileView
        name={`vm-${v.name}.sh`} text={errors.length ? '' : proxmoxCloudVm(v, t)} errors={errors} where={t(...PROXMOX_HOST)} run={bash(`vm-${v.name}.sh`)}
        docs={[['Cloud-Init Support', 'https://pve.proxmox.com/wiki/Cloud-Init_Support']]}
        does={[
          t(`Downloads the official ${CLOUD_IMAGES[v.image].label} image and checks it.`, `Downloadt de officiële image van ${CLOUD_IMAGES[v.image].label} en controleert die.`),
          t('Makes a machine with your account and SSH key, without a password.', 'Maakt een machine met jouw account en SSH-sleutel, zonder wachtwoord.'),
          v.template ? t('Turns it into a template to copy from.', 'Maakt er een template van om te kopiëren.') : t('Starts the machine.', 'Start de machine.'),
        ]}
      />
    </div>
  );
};

export const HomeAssistantVm = () => {
  const t = useT();
  const bash = useBash();
  const guestErrors = useGuestErrors();
  const [v, set] = useForm({ name: 'homeassistant', id: '', cores: '2', memory: '4096', storage: 'local-lvm', bridge: 'vmbr0' });
  const errors = guestErrors(v, { disk: false });
  return (
    <div className="space-y-5">
      <GuestFields v={v} set={set} disk={false} />
      <FileView
        name="home-assistant.sh" text={errors.length ? '' : homeAssistantVm(v, t)} errors={errors} where={t(...PROXMOX_HOST)} run={bash('home-assistant.sh')}
        docs={[['Home Assistant', 'https://www.home-assistant.io/installation/alternative']]}
        does={[
          t('Looks up the current version and downloads it from the GitHub page of Home Assistant.', 'Zoekt de huidige versie op en downloadt die van de GitHub-pagina van Home Assistant.'),
          t('Makes a virtual machine with a 32 GB disk and starts it, also after a restart of the host.', 'Maakt een virtuele machine met een schijf van 32 GB en start die, ook na een herstart van de host.'),
          t('Removes the download afterwards.', 'Ruimt de download daarna op.'),
        ]}
      />
    </div>
  );
};

export const DockerInstall = () => {
  const t = useT();
  const bash = useBash();
  const [v, set] = useForm({ group: false });
  return (
    <div className="space-y-5">
      <Check on={v.group} onChange={set('group')} testid="f-group" hint={t('Whoever may use docker can do as much as root. Fine on your own server at home.', 'Wie docker mag gebruiken, kan evenveel als root. Prima op je eigen server thuis.')}>{t('Let my account use docker without sudo', 'Laat mijn account docker gebruiken zonder sudo')}</Check>
      <FileView
        name={t('install-docker.sh', 'docker-installeren.sh')} text={dockerInstall(v, t)} where="Debian, Ubuntu, Raspberry Pi OS (64-bit)" run={bash(t('install-docker.sh', 'docker-installeren.sh'), true)}
        docs={[['Docker on Debian', 'https://docs.docker.com/engine/install/debian/'], ['Docker on Ubuntu', 'https://docs.docker.com/engine/install/ubuntu/']]}
        does={[
          t('Removes older Docker packages of the distribution, after asking. Your images and data stay.', 'Verwijdert oudere Docker-pakketten van de distributie, nadat het dat vraagt. Je images en data blijven.'),
          t('Adds the package source of Docker itself, so updates come along with the rest.', 'Voegt de pakketbron van Docker zelf toe, zodat updates gewoon meekomen.'),
          t('Installs Docker and Docker Compose.', 'Installeert Docker en Docker Compose.'),
          v.group && t('Adds your account to the docker group.', 'Zet je account in de groep docker.'),
        ]}
      />
    </div>
  );
};

export const ServerSetup = () => {
  const t = useT();
  const bash = useBash();
  const keyErrors = useKeyErrors();
  const [v, set] = useForm({ user: t('sysadmin', 'beheer'), key: '', timeZone: myTimeZone(), onlyKeys: true, firewall: true, updates: true, fail2ban: false });
  const errors = [...keyErrors(v), !isTimeZone(v.timeZone) && t('Unknown time zone. Write it like Europe/Brussels.', 'Onbekende tijdzone. Schrijf ze zoals Europe/Brussels.')].filter(Boolean);
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <Text v={v} set={set} k="user" label={t('Username', 'Gebruikersnaam')} />
        <Text v={v} set={set} k="timeZone" label={t('Time zone', 'Tijdzone')} />
      </div>
      <KeyField v={v} set={set} />
      <div className="space-y-3">
        <Check on={v.onlyKeys} onChange={set('onlyKeys')} testid="f-onlykeys">{t('Log in with an SSH key only, not with a password or as root', 'Alleen inloggen met een SSH-sleutel, niet met een wachtwoord of als root')}</Check>
        <Check on={v.firewall} onChange={set('firewall')} testid="f-firewall">{t('Firewall that only lets SSH in', 'Firewall die alleen SSH binnenlaat')}</Check>
        <Check on={v.updates} onChange={set('updates')} testid="f-updates">{t('Install security updates by itself', 'Beveiligingsupdates vanzelf installeren')}</Check>
        <Check on={v.fail2ban} onChange={set('fail2ban')} testid="f-fail2ban">{t('Shut out addresses that keep guessing (fail2ban)', 'Adressen buitensluiten die blijven raden (fail2ban)')}</Check>
      </div>
      <FileView
        name={t('server-setup.sh', 'server-inrichten.sh')} text={errors.length ? '' : serverSetup(v, t)} errors={errors} where={t('a new Debian or Ubuntu server, as root', 'een nieuwe Debian- of Ubuntu-server, als root')}
        run={[...bash(t('server-setup.sh', 'server-inrichten.sh')), [t('Keep this window open and test in a second window whether you can log in. Only then close the first one.', 'Laat dit venster open en test in een tweede venster of je kunt inloggen. Sluit het eerste pas daarna.')]]}
        does={[
          t(`Updates the server and makes the account ${v.user} with sudo and your key.`, `Werkt de server bij en maakt het account ${v.user} met sudo en jouw sleutel.`),
          v.onlyKeys && t('Switches off logging in with a password and as root. The settings are checked first.', 'Zet inloggen met een wachtwoord en als root uit. De instellingen worden eerst gecontroleerd.'),
          v.firewall && t('Blocks all incoming traffic except SSH. Open other ports yourself with ufw allow.', 'Blokkeert al het inkomende verkeer behalve SSH. Andere poorten open je zelf met ufw allow.'),
          v.updates && t('Installs security updates daily.', 'Installeert dagelijks beveiligingsupdates.'),
          v.fail2ban && t('Installs fail2ban for SSH.', 'Installeert fail2ban voor SSH.'),
        ]}
      />
    </div>
  );
};

export const WindowsApps = () => {
  const t = useT();
  const [apps, setApps] = useState(['Mozilla.Firefox', '7zip.7zip', 'VideoLAN.VLC']);
  const [upgrade, setUpgrade] = useState(false);
  const toggle = (id) => (on) => setApps(on ? [...apps, id] : apps.filter((a) => a !== id));
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
        {WINDOWS_APPS.map(([en, nl, items]) => (
          <fieldset key={en}>
            <legend className="text-sm font-semibold text-white mb-2">{t(en, nl)}</legend>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">{items.map(([id, name]) => <Check key={id} on={apps.includes(id)} onChange={toggle(id)} testid={`app-${id}`}>{name}</Check>)}</div>
          </fieldset>
        ))}
      </div>
      <Check on={upgrade} onChange={setUpgrade} testid="f-upgrade">{t('Also update the programs I already have', 'Werk ook de programma’s bij die ik al heb')}</Check>
      <FileView
        name={t('programs.ps1', 'programmas.ps1')} text={windowsApps({ apps, upgrade }, t)} where={t('Windows 11, or Windows 10 with winget', 'Windows 11, of Windows 10 met winget')}
        errors={apps.length ? [] : [t('Choose at least one program.', 'Kies minstens één programma.')]}
        docs={[['winget', 'https://learn.microsoft.com/windows/package-manager/winget/']]}
        run={[[t('Open Terminal or PowerShell from the start menu, copy the script and paste it. Windows may ask for permission per program.', 'Open Terminal of PowerShell via het startmenu, kopieer het script en plak het. Windows kan per programma om toestemming vragen.')]]}
        does={[
          t(`Installs ${apps.length} ${apps.length === 1 ? 'program' : 'programs'} with winget, from the maker's own download.`, `Installeert ${apps.length} ${apps.length === 1 ? 'programma' : 'programma’s'} met winget, van de download van de maker zelf.`),
          t('Accepts the terms of those programs for you.', 'Gaat in jouw naam akkoord met de voorwaarden van die programma’s.'),
          upgrade && t('Updates all other programs winget knows.', 'Werkt alle andere programma’s bij die winget kent.'),
        ]}
      />
    </div>
  );
};

const useWindows = () => {
  const t = useT();
  return (name) => [
    [t('Download the script and read it. Right-click the start button and choose Terminal (Administrator). Go to your downloads:', 'Download het script en lees het. Klik met rechts op de startknop en kies Terminal (Administrator). Ga naar je downloads:'), 'cd "$HOME\\Downloads"'],
    [t('Start it, for this one time only:', 'Start het, alleen voor deze ene keer:'), `powershell -ExecutionPolicy Bypass -File .\\${name}`],
  ];
};
const WIN = 'Windows 10, Windows 11';

export const OfficeInstall = () => {
  const t = useT();
  const windows = useWindows();
  const [v, set] = useForm({ plan: 'O365BusinessRetail', apps: ['Word', 'Excel', 'PowerPoint', 'Outlook', 'OneNote', 'OneDrive'], language: 'MatchOS', channel: 'Current', bits: '64', visio: false, project: false, removeOld: true });
  return (
    <div className="space-y-5">
      <Labeled label={t('Your subscription', 'Je abonnement')}><Choice label={t('Your subscription', 'Je abonnement')} value={v.plan} onChange={set('plan')} testid="f-plan" options={OFFICE_PLANS.map(([id, en, nl]) => [id, t(en, nl)])} /></Labeled>
      <fieldset>
        <legend className="text-sm font-semibold text-white mb-2">{t('Programs', 'Programma’s')}</legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {OFFICE_APPS.map(([id, name]) => <Check key={id} on={v.apps.includes(id)} onChange={(on) => set('apps')(on ? [...v.apps, id] : v.apps.filter((a) => a !== id))} testid={`app-${id}`}>{name}</Check>)}
          <Check on={v.visio} onChange={set('visio')} testid="f-visio">Visio</Check>
          <Check on={v.project} onChange={set('project')} testid="f-project">Project</Check>
        </div>
      </fieldset>
      <Choice label={t('Language', 'Taal')} value={v.language} onChange={set('language')} testid="f-language" options={OFFICE_LANGUAGES.map(([id, en, nl]) => [id, t(en, nl)])} />
      <Choice label={t('Updates', 'Updates')} value={v.channel} onChange={set('channel')} testid="f-channel" options={[['Current', t('New features at once', 'Nieuwe functies meteen')], ['MonthlyEnterprise', t('Once a month', 'Eén keer per maand')]]} />
      <Choice label="Bits" value={v.bits} onChange={set('bits')} testid="f-bits" options={[['64', '64-bit'], ['32', '32-bit']]} />
      <Check on={v.removeOld} onChange={set('removeOld')} testid="f-removeold">{t('Remove old Office versions (2007 to 2016, installed from a disc or .msi)', 'Verwijder oude Office-versies (2007 tot 2016, van een schijf of .msi)')}</Check>
      <FileView
        name={t('install-office.ps1', 'office-installeren.ps1')} text={officeInstall(v, t)} where={WIN} run={windows(t('install-office.ps1', 'office-installeren.ps1'))}
        errors={v.apps.length ? [] : [t('Choose at least one program.', 'Kies minstens één programma.')]}
        docs={[['Office Deployment Tool', 'https://learn.microsoft.com/microsoft-365-apps/deploy/office-deployment-tool-configuration-options']]}
        does={[
          t('Gets the Office Deployment Tool of Microsoft with winget and checks its signature.', 'Haalt de Office Deployment Tool van Microsoft op met winget en controleert de handtekening.'),
          t('Installs only the programs you ticked.', 'Installeert alleen de programma’s die je aanvinkte.'),
          v.removeOld && t('Removes old Office versions that came from a disc or .msi.', 'Verwijdert oude Office-versies die van een schijf of .msi komen.'),
          t('You still need a subscription to use Office.', 'Je hebt nog altijd een abonnement nodig om Office te gebruiken.'),
        ]}
      />
    </div>
  );
};

export const OfficeRemove = () => {
  const t = useT();
  const windows = useWindows();
  const [v, set] = useForm({ version: 'All', cleanup: false });
  return (
    <div className="space-y-5">
      <Choice label={t('Version', 'Versie')} value={v.version} onChange={set('version')} testid="f-version" options={OFFICE_VERSIONS.map(([id, en, nl]) => [id, t(en, nl)])} />
      <Check on={v.cleanup} onChange={set('cleanup')} testid="f-cleanup" hint={t('Only when Office keeps giving trouble after the normal removal.', 'Alleen als Office na het gewone verwijderen problemen blijft geven.')}>{t('Also clean up leftovers in folders and the registry', 'Ruim ook resten op in mappen en het register')}</Check>
      {v.cleanup && <Verdict state="warn" title={t('This removes everything of Office, whichever version you chose', 'Dit verwijdert alles van Office, welke versie je ook koos')}>{t('Visio and Project go too, and so do your Outlook profile and settings. Outlook data files (.pst) are not touched, but do make a back-up of them. Run it as the user who has the problem.', 'Ook Visio en Project gaan weg, net als je Outlook-profiel en je instellingen. Outlook-gegevensbestanden (.pst) blijven staan, maar maak er toch een back-up van. Voer het uit als de gebruiker die het probleem heeft.')}</Verdict>}
      <FileView
        name={t('remove-office.ps1', 'office-verwijderen.ps1')} text={officeRemove(v, t)} where={WIN} run={windows(t('remove-office.ps1', 'office-verwijderen.ps1'))}
        docs={[['Get Help', 'https://learn.microsoft.com/troubleshoot/microsoft-365/admin/miscellaneous/get-help-office-uninstall'], [t('Remove by hand', 'Handmatig verwijderen'), 'https://support.microsoft.com/office/lifecycle/manually-uninstall-office']]}
        does={[
          t('Asks you to type OFFICE before it starts.', 'Vraagt je om OFFICE te typen voor het begint.'),
          t('Downloads Get Help, the removal tool of Microsoft, checks its signature and lets it remove Office.', 'Downloadt Get Help, het verwijderprogramma van Microsoft, controleert de handtekening en laat het Office verwijderen.'),
          v.cleanup && t('Saves your signatures, templates and every registry key in a folder on your desktop.', 'Bewaart je handtekeningen, sjablonen en elke registersleutel in een map op je bureaublad.'),
          v.cleanup && t('Then removes the tasks, service, folders and registry keys that Microsoft lists for removal by hand.', 'Verwijdert daarna de taken, dienst, mappen en registersleutels die Microsoft noemt bij handmatig verwijderen.'),
          t('Does not touch your documents.', 'Komt niet aan je documenten.'),
        ]}
      />
    </div>
  );
};

export const OneDriveInstall = () => {
  const t = useT();
  const windows = useWindows();
  const [v, set] = useForm({ unblock: true, silent: false, folders: false, tenant: '' });
  const tenant = v.tenant.trim();
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Check on={v.unblock} onChange={set('unblock')} testid="f-unblock">{t('Lift a block on OneDrive, if there is one', 'Hef een blokkade van OneDrive op, als die er is')}</Check>
        <Check on={v.silent} onChange={set('silent')} testid="f-silent" hint={t('For work PCs that are joined to Microsoft Entra.', 'Voor werk-pc’s die gekoppeld zijn aan Microsoft Entra.')}>{t('Sign in by itself with the work account', 'Vanzelf aanmelden met het werkaccount')}</Check>
        <Check on={v.folders} onChange={set('folders')} testid="f-folders">{t('Keep Desktop, Documents and Pictures in OneDrive', 'Bureaublad, Documenten en Afbeeldingen in OneDrive bewaren')}</Check>
      </div>
      {v.folders && <Text v={v} set={set} k="tenant" label={t('Tenant ID of your organisation', 'Tenant-ID van je organisatie')} hint={t('You find it in the Microsoft Entra admin center under Overview.', 'Je vindt het in het Microsoft Entra-beheercentrum bij Overzicht.')} placeholder="00000000-0000-0000-0000-000000000000" />}
      <FileView
        name={t('install-onedrive.ps1', 'onedrive-installeren.ps1')} text={oneDriveInstall({ ...v, tenant }, t)} where={WIN} run={windows(t('install-onedrive.ps1', 'onedrive-installeren.ps1'))}
        errors={v.folders && !isTenantId(tenant) ? [t('Fill in the tenant ID of your organisation.', 'Vul het tenant-ID van je organisatie in.')] : []}
        docs={[['OneDrive', 'https://learn.microsoft.com/sharepoint/per-machine-installation'], [t('Policies', 'Beleidsregels'), 'https://learn.microsoft.com/sharepoint/use-group-policy']]}
        does={[
          t('Downloads the current OneDrive from Microsoft and checks its signature.', 'Downloadt de huidige OneDrive van Microsoft en controleert de handtekening.'),
          t('Installs it once for all accounts on the PC.', 'Installeert het één keer voor alle accounts op de pc.'),
          v.silent && t('Sets the policy for signing in by itself.', 'Stelt de regel in om vanzelf aan te melden.'),
          v.folders && t('Moves Desktop, Documents and Pictures to OneDrive at the next sign-in. The user gets a message.', 'Verplaatst Bureaublad, Documenten en Afbeeldingen bij de volgende aanmelding naar OneDrive. De gebruiker krijgt een melding.'),
        ]}
      />
    </div>
  );
};

export const OneDriveRemove = () => {
  const t = useT();
  const windows = useWindows();
  const [v, set] = useForm({ cleanup: true, block: false });
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Check on={v.cleanup} onChange={set('cleanup')} testid="f-cleanup">{t('Also clean up leftovers in folders and the registry', 'Ruim ook resten op in mappen en het register')}</Check>
        <Check on={v.block} onChange={set('block')} testid="f-block" hint={t('Holds for everyone on this PC. "Install OneDrive" on this site lifts it again.', 'Geldt voor iedereen op deze pc. "OneDrive installeren" op deze site heft het weer op.')}>{t('Keep OneDrive from coming back', 'Voorkom dat OneDrive terugkomt')}</Check>
      </div>
      <Verdict state="warn" title={t('First check that OneDrive is done syncing', 'Kijk eerst of OneDrive klaar is met synchroniseren')}>{t('Files that are not online yet stay in your OneDrive folder. The script does not touch that folder.', 'Bestanden die nog niet online staan, blijven in je OneDrive-map. Het script komt niet aan die map.')}</Verdict>
      <FileView
        name={t('remove-onedrive.ps1', 'onedrive-verwijderen.ps1')} text={oneDriveRemove(v, t)} where={WIN} run={windows(t('remove-onedrive.ps1', 'onedrive-verwijderen.ps1'))}
        docs={[['OneDrive', 'https://support.microsoft.com/office/f32a17ce-3336-40fe-9c38-6efb09f944b0']]}
        does={[
          t('Stops if your Desktop, Documents or Pictures are still in OneDrive.', 'Stopt als je Bureaublad, Documenten of Afbeeldingen nog in OneDrive staan.'),
          t('Asks you to type ONEDRIVE before it starts, and runs the uninstaller of OneDrive.', 'Vraagt je om ONEDRIVE te typen voor het begint, en voert de verwijdering van OneDrive zelf uit.'),
          v.cleanup && t('Removes tasks, start-up entries, the icon in Explorer and program folders. Every registry key is saved on your desktop first.', 'Verwijdert taken, opstartregels, het pictogram in Verkenner en programmamappen. Elke registersleutel wordt eerst op je bureaublad bewaard.'),
          v.block && t('Sets the policy that blocks OneDrive.', 'Stelt de regel in die OneDrive blokkeert.'),
        ]}
      />
    </div>
  );
};

export const WindowsCheck = () => {
  const t = useT();
  const windows = useWindows();
  const [checks, setChecks] = useState(CHECKS.map(([id]) => id));
  const [repair, setRepair] = useState(false);
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-3">
        {CHECKS.map(([id, en, nl]) => <Check key={id} on={checks.includes(id)} onChange={(on) => setChecks(on ? [...checks, id] : checks.filter((c) => c !== id))} testid={`check-${id}`}>{t(en, nl)}</Check>)}
      </div>
      <Check on={repair} onChange={setRepair} testid="f-repair" hint={t('Runs DISM and sfc, the repair tools of Windows. Count on half an hour.', 'Voert DISM en sfc uit, de herstelprogramma’s van Windows. Reken op een halfuur.')}>{t('Then also repair damaged Windows files', 'Herstel daarna ook beschadigde Windows-bestanden')}</Check>
      <FileView
        name={t('pc-check.ps1', 'pc-controle.ps1')} text={windowsCheck({ checks, repair }, t)} where={WIN} run={windows(t('pc-check.ps1', 'pc-controle.ps1'))}
        errors={checks.length ? [] : [t('Choose at least one check.', 'Kies minstens één controle.')]}
        does={[
          repair ? t('Reads the state of the PC, and then repairs damaged Windows files.', 'Leest de toestand van de pc en herstelt daarna beschadigde Windows-bestanden.') : t('Only reads. It changes nothing.', 'Leest alleen. Het verandert niets.'),
          t('Puts a report on your desktop and sends nothing. The report holds the name of the PC and your OneDrive address.', 'Zet een verslag op je bureaublad en verstuurt niets. In het verslag staan de naam van de pc en je OneDrive-adres.'),
          t('Marks what needs your attention with ATTENTION.', 'Zet LET OP bij wat je aandacht vraagt.'),
        ]}
      />
    </div>
  );
};

const isHost = (s) => /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i.test(s);

export const DockerProjects = () => {
  const t = useT();
  const [ids, setIds] = useState(['jellyfin', 'uptimekuma', 'homepage']);
  const [ports, setPorts] = useState({});
  const [v, set] = useForm({ host: 'localhost', timeZone: myTimeZone() });
  const chosen = PROJECTS.filter((p) => ids.includes(p.id));
  const { wrong, double } = portProblems(chosen, ports);
  const errors = [
    !ids.length && t('Choose at least one project.', 'Kies minstens één project.'),
    !isHost(v.host) && t('Fill in the address of your server, without http://.', 'Vul het adres van je server in, zonder http://.'),
    !isTimeZone(v.timeZone) && t('Unknown time zone. Write it like Europe/Brussels.', 'Onbekende tijdzone. Schrijf ze zoals Europe/Brussels.'),
    ...wrong.map((n) => t(`The port of ${n} must be between 1 and 65535.`, `De poort van ${n} moet tussen 1 en 65535 liggen.`)),
    ...double.map(({ port, names }) => t(`Port ${port} is used twice: ${names.join(' and ')}.`, `Poort ${port} is dubbel gebruikt: ${names.join(' en ')}.`)),
  ].filter(Boolean);
  const socket = ids.includes('portainer') || ids.includes('homeassistant');
  return (
    <div className="space-y-6">
      {PROJECT_GROUPS.map(([g, en, nl]) => (
        <fieldset key={g}>
          <legend className="text-sm font-semibold text-white mb-2">{t(en, nl)}</legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {PROJECTS.filter((p) => p.group === g).map((p) => (
              <div key={p.id} className="rounded-xl p-4" style={{ ...sub, borderColor: ids.includes(p.id) ? '#ffb224' : 'rgba(255,255,255,.1)' }}>
                <Check on={ids.includes(p.id)} onChange={(on) => setIds(on ? [...ids, p.id] : ids.filter((x) => x !== p.id))} hint={t(p.en, p.nl)} testid={`project-${p.id}`}>{p.name}</Check>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="grid sm:grid-cols-2 gap-4">
        <Text v={v} set={set} k="host" label={t('Address of your server', 'Adres van je server')} hint={t('Such as 192.168.1.10. Localhost if you try it on this computer.', 'Zoals 192.168.1.10. Localhost als je het op deze computer probeert.')} />
        <Text v={v} set={set} k="timeZone" label={t('Time zone', 'Tijdzone')} />
      </div>
      {chosen.some((p) => p.port) && (
        <fieldset>
          <legend className="text-sm font-semibold text-white mb-2">{t('Ports', 'Poorten')}</legend>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {chosen.filter((p) => p.port).map((p) => <Labeled key={p.id} label={p.name}><Input value={String(ports[p.id] ?? p.port)} onChange={(x) => setPorts({ ...ports, [p.id]: x })} testid={`port-${p.id}`} /></Labeled>)}
          </div>
        </fieldset>
      )}
      <FileView
        name="compose.yaml" text={errors.length ? '' : composeFile({ ids, ports, ...v }, t)} errors={errors} where={t('a computer or server with Docker', 'een computer of server met Docker')}
        run={[
          [t('Save it as compose.yaml in an empty folder, go to that folder and start everything:', 'Bewaar het als compose.yaml in een lege map, ga naar die map en start alles:'), 'docker compose up -d'],
          [t('See whether everything runs:', 'Kijk of alles draait:'), 'docker compose ps'],
          [t('Stop it. Your data stays:', 'Stop het. Je data blijft:'), 'docker compose down'],
        ]}
        does={[
          t(`Downloads and starts ${chosen.length} ${chosen.length === 1 ? 'project' : 'projects'} from the makers' own images.`, `Downloadt en start ${chosen.length} ${chosen.length === 1 ? 'project' : 'projecten'} met de images van de makers zelf.`),
          t('Keeps the data in Docker volumes and in folders next to the file, so updating loses nothing.', 'Bewaart de data in Docker-volumes en in mappen naast het bestand, zodat je bij een update niets kwijtraakt.'),
          t('Starts everything again after a restart of the server.', 'Start alles opnieuw na een herstart van de server.'),
          t('Is meant for your own network. Do not open these ports to the internet just like that.', 'Is bedoeld voor je eigen netwerk. Zet deze poorten niet zomaar open naar het internet.'),
          socket && t('Portainer and Home Assistant get deep access to the server. Only use them if you trust everyone who can reach them.', 'Portainer en Home Assistant krijgen diepe toegang tot de server. Gebruik ze alleen als je iedereen vertrouwt die erbij kan.'),
        ]}
      />
      {!errors.length && (
        <div className="space-y-3" data-testid="project-links">
          <p className="text-sm font-semibold text-white">{t('After starting', 'Na het starten')}</p>
          {chosen.map((p) => (
            <div key={p.id} className="rounded-xl p-4 text-sm text-white" style={sub}>
              <p><strong>{p.name}</strong> <a className="underline break-all" href={addressOf(p, v.host, ports)} target="_blank" rel="noopener noreferrer">{addressOf(p, v.host, ports)}</a></p>
              {p.note && <p className="mt-1 text-white text-opacity-70 break-words">{t(...p.note)}</p>}
              <p className="mt-1"><a className="underline text-white text-opacity-70" href={p.url} target="_blank" rel="noopener noreferrer">{t(`Manual of ${p.name}`, `Handleiding van ${p.name}`)}</a></p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const MinecraftServer = () => {
  const t = useT();
  const [v, set] = useForm({ type: 'PAPER', version: '', memory: '2', port: '25565', motd: t('Our server', 'Onze server'), players: '10', difficulty: 'normal', mode: 'survival', whitelist: '', ops: '' });
  const [eula, setEula] = useState(false);
  const errors = [
    !eula && t('Tick that you agree with the Minecraft terms.', 'Vink aan dat je akkoord gaat met de voorwaarden van Minecraft.'),
    !isMinecraftVersion(v.version.trim()) && t('Write the version like 1.21.4, or leave it empty.', 'Schrijf de versie zoals 1.21.4, of laat ze leeg.'),
    !isWhole(v.memory, 1, 64) && t('Memory is in GB, from 1 to 64.', 'Geheugen is in GB, van 1 tot 64.'),
    !isWhole(v.port, 1, 65535) && t('The port must be between 1 and 65535.', 'De poort moet tussen 1 en 65535 liggen.'),
    !isWhole(v.players, 1, 1000) && t('Fill in how many players may join.', 'Vul in hoeveel spelers mee mogen doen.'),
    !arePlayerNames(`${v.whitelist} ${v.ops}`) && t('Player names only have letters, digits and _.', 'Spelersnamen hebben alleen letters, cijfers en _.'),
  ].filter(Boolean);
  return (
    <div className="space-y-5">
      <Choice label={t('Kind of server', 'Soort server')} value={v.type} onChange={set('type')} testid="f-type" options={[['PAPER', t('Paper (fast, plugins)', 'Paper (snel, plugins)')], ['VANILLA', t('Vanilla (the original)', 'Vanilla (het origineel)')], ['FABRIC', 'Fabric (mods)']]} />
      <Grid>
        <Text v={v} set={set} k="motd" label={t('Name in the server list', 'Naam in de serverlijst')} />
        <Text v={v} set={set} k="version" label={t('Version', 'Versie')} placeholder={t('empty: the newest', 'leeg: de nieuwste')} />
        <Text v={v} set={set} k="players" label={t('Players at once', 'Spelers tegelijk')} />
        <Text v={v} set={set} k="memory" label={t('Memory in GB', 'Geheugen in GB')} />
        <Text v={v} set={set} k="port" label={t('Port', 'Poort')} />
      </Grid>
      <Choice label={t('Game mode', 'Spelmodus')} value={v.mode} onChange={set('mode')} testid="f-mode" options={[['survival', 'Survival'], ['creative', 'Creative'], ['adventure', 'Adventure']]} />
      <Choice label={t('Difficulty', 'Moeilijkheid')} value={v.difficulty} onChange={set('difficulty')} testid="f-difficulty" options={[['peaceful', 'Peaceful'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']]} />
      <div className="grid sm:grid-cols-2 gap-4">
        <Text v={v} set={set} k="whitelist" label={t('Only these players may join', 'Alleen deze spelers mogen meedoen')} hint={t('Names with a comma in between. Empty: everyone who knows the address.', 'Namen met een komma ertussen. Leeg: iedereen die het adres kent.')} />
        <Text v={v} set={set} k="ops" label={t('Players who may manage the server', 'Spelers die de server mogen beheren')} />
      </div>
      <Check on={eula} onChange={setEula} testid="f-eula">{t('I agree with the ', 'Ik ga akkoord met de ')}<a href="https://www.minecraft.net/eula" target="_blank" rel="noopener noreferrer" className="underline">{t('Minecraft terms (EULA)', 'voorwaarden van Minecraft (EULA)')}</a></Check>
      <FileView
        name="compose.yaml" text={errors.length ? '' : minecraftFile({ ...v, version: v.version.trim() }, t)} errors={errors} where={t('a computer or server with Docker', 'een computer of server met Docker')}
        docs={[['itzg/minecraft-server', 'https://docker-minecraft-server.readthedocs.io/']]}
        run={[
          [t('Save it as compose.yaml in an empty folder, go to that folder and start the server:', 'Bewaar het als compose.yaml in een lege map, ga naar die map en start de server:'), 'docker compose up -d'],
          [t('Follow the start. It is ready when it says "Done":', 'Volg het opstarten. Hij is klaar als er "Done" staat:'), 'docker compose logs -f'],
          [t('Give a command in the game:', 'Geef een commando in het spel:'), 'docker compose exec minecraft rcon-cli say Hallo'],
        ]}
        does={[
          t('Downloads the server software from Mojang, Paper or Fabric and starts it.', 'Downloadt de serversoftware van Mojang, Paper of Fabric en start die.'),
          t('Keeps the world in the data folder next to the file. Copy that folder as a backup.', 'Bewaart de wereld in de map data naast het bestand. Kopieer die map als back-up.'),
          t(`Players at home join with the address of the server${v.port === '25565' ? '' : ` and :${v.port}`}. For friends elsewhere you forward port ${v.port} in your router.`, `Spelers thuis verbinden met het adres van de server${v.port === '25565' ? '' : ` en :${v.port}`}. Voor vrienden buitenshuis stuur je poort ${v.port} door in je router.`),
        ]}
      />
    </div>
  );
};

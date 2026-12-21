// Install scripts, made from what a visitor filled in. Every function gets t(english, dutch) for
// the comments and messages in the script. Nothing here runs anything: the visitor reads the
// script first and starts it on their own machine.
// The steps follow the official manuals; the page under each tool links to them.

/** A value for a shell script, quoted so it can never be read as a command. */
export const sh = (v) => `'${String(v).replace(/'/g, `'\\''`)}'`;

export const isHostname = (s) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(s);
export const isUserName = (s) => /^[a-z_][a-z0-9_-]{0,31}$/.test(s) && s !== 'root';
export const isName = (s) => /^[a-z][a-z0-9_-]{0,39}$/i.test(s); // Proxmox storages and bridges
export const isWhole = (s, min, max) => /^\d{1,9}$/.test(String(s)) && +s >= min && +s <= max;
export const isIp = (s) => /^(\d{1,3}\.){3}\d{1,3}$/.test(s) && s.split('.').every((n) => +n < 256);
export const isIpWithMask = (s) => { const [ip, mask, ...rest] = s.split('/'); return !rest.length && isIp(ip) && isWhole(mask, 1, 32); };
export const isSshKey = (s) => /^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521)|sk-ssh-ed25519@openssh\.com|sk-ecdsa-sha2-nistp256@openssh\.com) [A-Za-z0-9+/]{60,}={0,3}( [^\r\n]*)?$/.test(s.trim());
export const isTimeZone = (s) => { try { return !!s && !/\s/.test(s) && !!new Intl.DateTimeFormat('en', { timeZone: s }); } catch { return false; } };

const lines = (...parts) => `${parts.flat().filter((l) => l !== null && l !== false && l !== undefined).join('\n')}\n`;

const head = (t, en, nl, sources) => [
  '#!/usr/bin/env bash',
  `# ${t(en, nl)}`,
  `# ${t('Made on https://127.be. Read it before you run it.', 'Gemaakt op https://127.be. Lees het voor je het uitvoert.')}`,
  ...sources.map((s) => `# ${t('Source', 'Bron')}: ${s}`),
  'set -euo pipefail',
  '',
  'stop() { echo "$*" >&2; exit 1; }',
];
const root = (t) => `[ "$(id -u)" -eq 0 ] || stop ${sh(t('Run this script as root.', 'Voer dit script uit als root.'))}`;
const onProxmox = (t) => `command -v pveversion >/dev/null || stop ${sh(t('This is not a Proxmox VE host.', 'Dit is geen Proxmox VE-host.'))}`;

const PVE_REPO = [
  'Types: deb',
  'URIs: http://download.proxmox.com/debian/pve',
  'Suites: trixie',
  'Components: pve-no-subscription',
  'Signed-By: /usr/share/keyrings/proxmox-archive-keyring.gpg',
];

export const proxmoxPostInstall = ({ enterpriseOff = true, freeRepo = true, update = true }, t) => lines(
  head(t, 'Proxmox VE 9: first things to do after installing', 'Proxmox VE 9: eerste stappen na de installatie', ['https://pve.proxmox.com/wiki/Package_Repositories']),
  root(t),
  onProxmox(t),
  '. /etc/os-release',
  `[ "$VERSION_CODENAME" = trixie ] || stop ${sh(t('This script is for Proxmox VE 9 (Debian 13).', 'Dit script is voor Proxmox VE 9 (Debian 13).'))}`,
  '',
  `# ${t('Keep a copy of the current package sources', 'Bewaar een kopie van de huidige pakketbronnen')}`,
  'backup="/root/apt-sources-$(date +%Y%m%d-%H%M%S)"',
  'cp -a /etc/apt/sources.list.d "$backup"',
  `echo ${sh(t('Copy of your package sources:', 'Kopie van je pakketbronnen:'))} "$backup"`,
  enterpriseOff && [
    '',
    `# ${t('Switch off the sources that need a paid subscription', 'Zet de bronnen uit waarvoor je een betaald abonnement nodig hebt')}`,
    'for file in /etc/apt/sources.list.d/pve-enterprise.sources /etc/apt/sources.list.d/ceph.sources; do',
    '  [ -f "$file" ] || continue',
    '  new="$(mktemp)"',
    `  awk 'BEGIN { RS = ""; ORS = "\\n\\n" }`,
    '    /enterprise\\.proxmox\\.com/ { gsub(/\\nEnabled:[^\\n]*/, ""); sub(/^Enabled:[^\\n]*\\n/, ""); $0 = $0 "\\nEnabled: no" }',
    `    { print }' "$file" > "$new"`,
    '  cat "$new" > "$file"',
    '  rm -f "$new"',
    `  echo ${sh(t('Switched off:', 'Uitgezet:'))} "$file"`,
    'done',
  ],
  freeRepo && [
    '',
    `# ${t('Add the free source. Proxmox advises against it for production servers.', 'Voeg de gratis bron toe. Proxmox raadt die af voor productieservers.')}`,
    "if grep -rqsE '^(Components:|deb ).*pve-no-subscription' /etc/apt/sources.list /etc/apt/sources.list.d; then",
    `  echo ${sh(t('The free source was already there.', 'De gratis bron stond er al.'))}`,
    'else',
    "  cat > /etc/apt/sources.list.d/proxmox.sources <<'REPO'",
    ...PVE_REPO,
    'REPO',
    'fi',
  ],
  update && [
    '',
    `# ${t('Install all updates. apt first shows what it will do and asks for your ok.', 'Installeer alle updates. apt toont eerst wat het gaat doen en vraagt je akkoord.')}`,
    'apt-get update',
    'apt-get dist-upgrade',
  ],
  '',
  `echo ${sh(t('Done. Restart the host if a new kernel was installed.', 'Klaar. Herstart de host als er een nieuwe kernel bij zat.'))}`,
);

export const proxmoxOnDebian = ({ osProber = true }, t) => lines(
  head(t, 'Proxmox VE 9 on a clean Debian 13', 'Proxmox VE 9 op een verse Debian 13', ['https://pve.proxmox.com/wiki/Install_Proxmox_VE_on_Debian_13_Trixie']),
  `# ${t('Run it twice: once now, and once more after the restart.', 'Voer het twee keer uit: nu, en nog eens na de herstart.')}`,
  root(t),
  '. /etc/os-release',
  `[ "$ID" = debian ] && [ "$VERSION_CODENAME" = trixie ] || stop ${sh(t('This script is for Debian 13 (trixie).', 'Dit script is voor Debian 13 (trixie).'))}`,
  `[ "$(dpkg --print-architecture)" = amd64 ] || stop ${sh(t('Proxmox VE needs a 64-bit Intel or AMD processor.', 'Proxmox VE heeft een 64-bits Intel- of AMD-processor nodig.'))}`,
  '',
  `# ${t('The name of this machine must point to its own address, not to 127.0.x.x', 'De naam van deze machine moet naar haar eigen adres wijzen, niet naar 127.0.x.x')}`,
  'address="$(hostname --ip-address || true)"',
  'case "$address" in',
  `  "" | 127.* | *" 127."* | ::1*) stop ${sh(t('Fix /etc/hosts first: put a line with the fixed IP address and name of this machine in it, and remove the 127.0.1.1 line. Now it says:', 'Pas eerst /etc/hosts aan: zet er een regel in met het vaste IP-adres en de naam van deze machine, en haal de regel met 127.0.1.1 weg. Nu staat er:'))} "$address" ;;`,
  'esac',
  '',
  'case "$(uname -r)" in',
  '*-pve)',
  `  # ${t('Second run: the Proxmox kernel is active, so install the rest', 'Tweede keer: de Proxmox-kernel draait, dus installeer de rest')}`,
  '  apt-get update',
  '  apt-get install proxmox-ve postfix open-iscsi chrony',
  `  # ${t('Remove the Debian kernel, so an update can never start it by accident', 'Verwijder de Debian-kernel, zodat een update die nooit per ongeluk start')}`,
  "  apt-get remove linux-image-amd64 'linux-image-6.12*'",
  '  update-grub',
  osProber && [
    `  # ${t('os-prober can mistake the disks of your virtual machines for other systems', 'os-prober kan de schijven van je virtuele machines aanzien voor andere systemen')}`,
    '  apt-get remove os-prober',
  ],
  `  echo ${sh(t('Done. Open this address in your browser and log in as root:', 'Klaar. Open dit adres in je browser en log in als root:'))} "https://\${address%% *}:8006"`,
  '  ;;',
  '*)',
  `  # ${t('First run: add the Proxmox source, check its key and install the kernel', 'Eerste keer: voeg de bron van Proxmox toe, controleer de sleutel en installeer de kernel')}`,
  '  key=/usr/share/keyrings/proxmox-archive-keyring.gpg',
  '  apt-get update',
  '  apt-get install wget ca-certificates',
  '  wget https://enterprise.proxmox.com/debian/proxmox-archive-keyring-trixie.gpg -O "$key"',
  '  echo "136673be77aba35dcce385b28737689ad64fd785a797e57897589aed08db6e45  $key" | sha256sum -c - \\',
  `    || { rm -f "$key"; stop ${sh(t('The key is not the one Proxmox publishes. Nothing was installed.', 'De sleutel is niet die van Proxmox. Er is niets geïnstalleerd.'))}; }`,
  "  cat > /etc/apt/sources.list.d/pve-install-repo.sources <<'REPO'",
  ...PVE_REPO,
  'REPO',
  '  apt-get update',
  '  apt-get full-upgrade',
  '  apt-get install proxmox-default-kernel',
  `  echo ${sh(t('Restart now with "systemctl reboot" and run this script again afterwards.', 'Herstart nu met "systemctl reboot" en voer dit script daarna opnieuw uit.'))}`,
  '  ;;',
  'esac',
);

export const LXC_SYSTEMS = [['debian-13-standard', 'Debian 13'], ['ubuntu-24.04-standard', 'Ubuntu 24.04'], ['alpine-3', 'Alpine']];

const freeId = (t, id, name) => (id
  ? [`${name}=${id}`, `pvesh get /cluster/nextid --vmid "$${name}" >/dev/null || stop ${sh(t('This number is already in use.', 'Dit nummer is al in gebruik.'))}`]
  : [`${name}="$(pvesh get /cluster/nextid)" # ${t('the first free number', 'het eerste vrije nummer')}`]);

export const proxmoxLxc = ({ id, name, system, cores, memory, disk, storage, bridge, ip, gateway, docker }, t) => lines(
  head(t, `Proxmox: make the LXC container ${name}`, `Proxmox: maak de LXC-container ${name}`, ['https://pve.proxmox.com/wiki/Linux_Container']),
  root(t),
  onProxmox(t),
  freeId(t, id, 'CTID'),
  '',
  `# ${t('Find and download the newest template', 'Zoek en download de nieuwste template')}`,
  'pveam update',
  `template="$(pveam available --section system | awk '{ print $2 }' | grep ${sh(`^${system.replace(/\./g, '\\.')}`)} | sort -V | tail -n 1 || true)"`,
  `[ -n "$template" ] || stop ${sh(t('Proxmox does not offer this template.', 'Proxmox biedt deze template niet aan.'))}`,
  'have="$(pveam list local)"',
  'case "$have" in *"$template"*) ;; *) pveam download local "$template" ;; esac',
  '',
  `# ${t('Unprivileged: root in the container is an ordinary user on the host', 'Unprivileged: root in de container is een gewone gebruiker op de host')}`,
  'pct create "$CTID" "local:vztmpl/$template" \\',
  `  --hostname ${name} \\`,
  '  --unprivileged 1 \\',
  docker ? `  --features nesting=1,keyctl=1 \\` : '  --features nesting=1 \\',
  `  --cores ${cores} --memory ${memory} --swap 512 \\`,
  `  --rootfs ${storage}:${disk} \\`,
  `  --net0 name=eth0,bridge=${bridge},ip=${ip ? `${ip},gw=${gateway}` : 'dhcp'} \\`,
  '  --onboot 1',
  'pct start "$CTID"',
  '',
  `echo ${sh(t('Done. Open the container with this command and choose a password with "passwd":', 'Klaar. Open de container met dit commando en kies een wachtwoord met "passwd":'))} "pct enter $CTID"`,
);

export const CLOUD_IMAGES = {
  'debian-13': { label: 'Debian 13', base: 'https://cloud.debian.org/images/cloud/trixie/latest', file: 'debian-13-genericcloud-amd64.qcow2', sums: 'SHA512SUMS', check: 'sha512sum' },
  'ubuntu-26.04': { label: 'Ubuntu 26.04 LTS', base: 'https://cloud-images.ubuntu.com/resolute/current', file: 'resolute-server-cloudimg-amd64.img', sums: 'SHA256SUMS', check: 'sha256sum' },
  'ubuntu-24.04': { label: 'Ubuntu 24.04 LTS', base: 'https://cloud-images.ubuntu.com/noble/current', file: 'noble-server-cloudimg-amd64.img', sums: 'SHA256SUMS', check: 'sha256sum' },
};

export const proxmoxCloudVm = ({ id, name, image, cores, memory, disk, storage, bridge, user, key, template }, t) => {
  const im = CLOUD_IMAGES[image];
  return lines(
    head(t, `Proxmox: ${im.label} ${template ? 'template' : 'virtual machine'} with cloud-init`, `Proxmox: ${im.label} als ${template ? 'template' : 'virtuele machine'} met cloud-init`, ['https://pve.proxmox.com/wiki/Cloud-Init_Support', `${im.base}/`]),
    root(t),
    onProxmox(t),
    freeId(t, id, 'VMID'),
    'work="$(mktemp -d /var/tmp/127-XXXXXX)"',
    `trap 'rm -rf "$work"' EXIT`,
    'cd "$work"',
    '',
    `# ${t('Download the official image and compare it with the published checksum', 'Download de officiële image en vergelijk ze met de gepubliceerde controlesom')}`,
    `wget ${im.base}/${im.file}`,
    `wget ${im.base}/${im.sums}`,
    `grep -E ${sh(`[ *]${im.file.replace(/\./g, '\\.')}$`)} ${im.sums} | ${im.check} -c - || stop ${sh(t('The download is damaged. Nothing was made.', 'De download is beschadigd. Er is niets aangemaakt.'))}`,
    '',
    `# ${t('Make the machine and put the image on its disk', 'Maak de machine en zet de image op haar schijf')}`,
    `qm create "$VMID" --name ${name} --ostype l26 --agent enabled=1 --cpu host \\`,
    `  --cores ${cores} --memory ${memory} --net0 virtio,bridge=${bridge} --scsihw virtio-scsi-pci`,
    `qm set "$VMID" --scsi0 "${storage}:0,import-from=$work/${im.file},discard=on"`,
    `qm set "$VMID" --ide2 ${storage}:cloudinit --boot order=scsi0 --serial0 socket --vga serial0`,
    `qm disk resize "$VMID" scsi0 ${disk}G`,
    '',
    `# ${t('Your account and network, filled in at the first start', 'Je account en netwerk, ingevuld bij de eerste start')}`,
    `cat > "$work/key.pub" <<'KEY'`,
    key.trim(),
    'KEY',
    `qm set "$VMID" --ciuser ${user} --sshkeys "$work/key.pub" --ipconfig0 ip=dhcp`,
    '',
    template ? [
      'qm template "$VMID"',
      `echo ${sh(t('Done. Make a new machine from it with:', 'Klaar. Maak er zo een nieuwe machine van:'))} "qm clone $VMID $((VMID + 1)) --name ${name}-1 && qm start $((VMID + 1))"`,
    ] : [
      'qm start "$VMID"',
      `echo ${sh(t(`Done. Look up the address in your router and log in with: ssh ${user}@address`, `Klaar. Zoek het adres op in je router en log in met: ssh ${user}@adres`))}`,
    ],
  );
};

export const homeAssistantVm = ({ id, name, cores, memory, storage, bridge }, t) => lines(
  head(t, 'Proxmox: virtual machine with Home Assistant OS', 'Proxmox: virtuele machine met Home Assistant OS', ['https://www.home-assistant.io/installation/alternative', 'https://github.com/home-assistant/operating-system/releases']),
  root(t),
  onProxmox(t),
  freeId(t, id, 'VMID'),
  'work="$(mktemp -d /var/tmp/127-XXXXXX)"',
  `trap 'rm -rf "$work"' EXIT`,
  'cd "$work"',
  '',
  `# ${t('Ask Home Assistant which version is current', 'Vraag Home Assistant welke versie de huidige is')}`,
  `version="$(wget -qO- https://raw.githubusercontent.com/home-assistant/version/master/stable.json | sed -n 's/.*"ova": *"\\([0-9.]*\\)".*/\\1/p' | head -n 1)"`,
  `[ -n "$version" ] || stop ${sh(t('Could not find the current version.', 'De huidige versie is niet gevonden.'))}`,
  `echo "Home Assistant OS $version"`,
  'wget "https://github.com/home-assistant/operating-system/releases/download/$version/haos_ova-$version.qcow2.xz"',
  `# ${t('Unpack it. xz also checks that the download is complete.', 'Pak uit. xz controleert meteen of de download volledig is.')}`,
  'unxz "haos_ova-$version.qcow2.xz"',
  '',
  `# ${t('Home Assistant OS starts with UEFI and without Secure Boot', 'Home Assistant OS start met UEFI en zonder Secure Boot')}`,
  `qm create "$VMID" --name ${name} --ostype l26 --machine q35 --bios ovmf --agent enabled=1 --cpu host \\`,
  `  --cores ${cores} --memory ${memory} --net0 virtio,bridge=${bridge} --scsihw virtio-scsi-pci --onboot 1`,
  `qm set "$VMID" --efidisk0 ${storage}:0,efitype=4m,pre-enrolled-keys=0`,
  `qm set "$VMID" --scsi0 "${storage}:0,import-from=$work/haos_ova-$version.qcow2,discard=on" --boot order=scsi0`,
  'qm start "$VMID"',
  '',
  `echo ${sh(t('Done. Give it five minutes and open http://homeassistant.local:8123', 'Klaar. Geef het vijf minuten en open http://homeassistant.local:8123'))}`,
);

export const dockerInstall = ({ group = false }, t) => lines(
  head(t, 'Docker with Docker Compose on Debian, Ubuntu or Raspberry Pi OS (64-bit)', 'Docker met Docker Compose op Debian, Ubuntu of Raspberry Pi OS (64-bits)', ['https://docs.docker.com/engine/install/debian/', 'https://docs.docker.com/engine/install/ubuntu/']),
  root(t),
  '. /etc/os-release',
  'case "$ID" in',
  '  debian | ubuntu) codename="${UBUNTU_CODENAME:-$VERSION_CODENAME}" ;;',
  `  *) stop ${sh(t('This script is for Debian, Ubuntu and 64-bit Raspberry Pi OS.', 'Dit script is voor Debian, Ubuntu en Raspberry Pi OS (64-bits).'))} ;;`,
  'esac',
  '',
  `# ${t('Packages from the distribution that clash with those of Docker. Your images and volumes stay.', 'Pakketten van de distributie die botsen met die van Docker. Je images en volumes blijven staan.')}`,
  'old=()',
  'for package in docker.io docker-compose docker-compose-v2 docker-doc docker-buildx podman-docker containerd runc; do',
  `  if [ "$(dpkg-query -W -f='\${db:Status-Status}' "$package" 2>/dev/null || true)" = installed ]; then old+=("$package"); fi`,
  'done',
  'if [ "${#old[@]}" -gt 0 ]; then apt-get remove "${old[@]}"; fi',
  '',
  `# ${t('Add the package source and key of Docker', 'Voeg de pakketbron en de sleutel van Docker toe')}`,
  'apt-get update',
  'apt-get install -y ca-certificates curl',
  'install -m 0755 -d /etc/apt/keyrings',
  'curl -fsSL "https://download.docker.com/linux/$ID/gpg" -o /etc/apt/keyrings/docker.asc',
  'chmod a+r /etc/apt/keyrings/docker.asc',
  'cat > /etc/apt/sources.list.d/docker.sources <<REPO',
  'Types: deb',
  'URIs: https://download.docker.com/linux/$ID',
  'Suites: $codename',
  'Components: stable',
  'Architectures: $(dpkg --print-architecture)',
  'Signed-By: /etc/apt/keyrings/docker.asc',
  'REPO',
  '',
  'apt-get update',
  'apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin',
  group && [
    '',
    `# ${t('Use docker without sudo. Careful: whoever may do that is as powerful as root.', 'Gebruik docker zonder sudo. Let op: wie dat mag, kan evenveel als root.')}`,
    'if [ -n "${SUDO_USER:-}" ] && [ "$SUDO_USER" != root ]; then',
    '  usermod -aG docker "$SUDO_USER"',
    `  echo ${sh(t('Log out and in again to use docker without sudo.', 'Log uit en weer in om docker zonder sudo te gebruiken.'))}`,
    'fi',
  ],
  '',
  'docker --version',
  'docker compose version',
  `echo ${sh(t('Done. Test it with: sudo docker run --rm hello-world', 'Klaar. Test het met: sudo docker run --rm hello-world'))}`,
);

export const serverSetup = ({ user, key, timeZone, firewall, updates, fail2ban, onlyKeys }, t) => lines(
  head(t, 'First setup of a new Debian or Ubuntu server', 'Eerste inrichting van een nieuwe Debian- of Ubuntu-server', ['https://documentation.ubuntu.com/server/how-to/software/automatic-updates']),
  root(t),
  `command -v apt-get >/dev/null || stop ${sh(t('This script is for Debian and Ubuntu.', 'Dit script is voor Debian en Ubuntu.'))}`,
  '',
  `# ${t('Updates and the packages used below', 'Updates en de pakketten die hieronder nodig zijn')}`,
  'apt-get update',
  'apt-get upgrade -y',
  `apt-get install -y sudo openssh-server tzdata${firewall ? ' ufw' : ''}${updates ? ' unattended-upgrades' : ''}${fail2ban ? ' fail2ban python3-systemd' : ''}`,
  `ln -sf /usr/share/zoneinfo/${timeZone} /etc/localtime`,
  `echo ${timeZone} > /etc/timezone`,
  '',
  `# ${t('An account of your own, so you no longer work as root', 'Een eigen account, zodat je niet meer als root werkt')}`,
  `if ! id ${user} >/dev/null 2>&1; then`,
  `  useradd --create-home --shell /bin/bash ${user}`,
  `  echo ${sh(t(`Choose a password for ${user}. You need it for sudo.`, `Kies een wachtwoord voor ${user}. Je hebt het nodig voor sudo.`))}`,
  `  passwd ${user}`,
  'fi',
  `usermod -aG sudo ${user}`,
  `home="$(getent passwd ${user} | cut -d: -f6)"`,
  `group="$(id -gn ${user})"`,
  `install -d -m 700 -o ${user} -g "$group" "$home/.ssh"`,
  'touch "$home/.ssh/authorized_keys"',
  `key=${sh(key.trim())}`,
  'grep -qxF "$key" "$home/.ssh/authorized_keys" || echo "$key" >> "$home/.ssh/authorized_keys"',
  `chown ${user}: "$home/.ssh/authorized_keys"`,
  'chmod 600 "$home/.ssh/authorized_keys"',
  onlyKeys && [
    '',
    `# ${t('Log in with your key only, and no longer as root', 'Log alleen nog in met je sleutel, en niet meer als root')}`,
    "grep -qE '^Include /etc/ssh/sshd_config.d/' /etc/ssh/sshd_config \\",
    `  || stop ${sh(t('This server does not read /etc/ssh/sshd_config.d. The SSH settings were left as they were.', 'Deze server leest /etc/ssh/sshd_config.d niet. De SSH-instellingen zijn niet aangepast.'))}`,
    "cat > /etc/ssh/sshd_config.d/00-127.conf <<'SSH'",
    'PermitRootLogin no',
    'PasswordAuthentication no',
    'KbdInteractiveAuthentication no',
    'SSH',
    'mkdir -p /run/sshd',
    `sshd -t || { rm -f /etc/ssh/sshd_config.d/00-127.conf; stop ${sh(t('The SSH settings are not valid and were put back.', 'De SSH-instellingen kloppen niet en zijn teruggezet.'))}; }`,
  ],
  firewall && [
    '',
    `# ${t('Firewall: block everything that comes in, except SSH on the port in use', 'Firewall: houd alles tegen wat binnenkomt, behalve SSH op de poort die je gebruikt')}`,
    'mkdir -p /run/sshd',
    `ssh_ports="$(sshd -T | awk '$1 == "port" { print $2 }')"`,
    `[ -n "$ssh_ports" ] || stop ${sh(t('The SSH port was not found. The firewall was left off.', 'De SSH-poort is niet gevonden. De firewall is niet aangezet.'))}`,
    'for port in $ssh_ports; do ufw allow "$port/tcp"; done',
    'ufw default deny incoming',
    'ufw default allow outgoing',
    'ufw --force enable',
  ],
  updates && [
    '',
    `# ${t('Install security updates by itself', 'Installeer beveiligingsupdates vanzelf')}`,
    "cat > /etc/apt/apt.conf.d/20auto-upgrades <<'APT'",
    'APT::Periodic::Update-Package-Lists "1";',
    'APT::Periodic::Unattended-Upgrade "1";',
    'APT',
  ],
  fail2ban && [
    '',
    `# ${t('Shut out addresses that keep guessing', 'Sluit adressen buiten die blijven raden')}`,
    "cat > /etc/fail2ban/jail.d/127-sshd.conf <<'JAIL'",
    '[sshd]',
    'enabled = true',
    'backend = systemd',
    'JAIL',
    'systemctl enable --now fail2ban',
    'systemctl restart fail2ban',
  ],
  onlyKeys && ['', 'systemctl reload-or-restart ssh'],
  '',
  `echo ${sh(t(`Done. Keep this window open and first test in a second one: ssh ${user}@address`, `Klaar. Laat dit venster open en test eerst in een tweede: ssh ${user}@adres`))}`,
);

// winget package names, as they are in https://github.com/microsoft/winget-pkgs
export const WINDOWS_APPS = [
  ['Browsers', 'Browsers', [['Mozilla.Firefox', 'Firefox'], ['Google.Chrome', 'Google Chrome'], ['Brave.Brave', 'Brave'], ['Vivaldi.Vivaldi', 'Vivaldi']]],
  ['Everyday', 'Dagelijks', [['7zip.7zip', '7-Zip'], ['VideoLAN.VLC', 'VLC'], ['Bitwarden.Bitwarden', 'Bitwarden'], ['KeePassXCTeam.KeePassXC', 'KeePassXC'], ['Mozilla.Thunderbird', 'Thunderbird'], ['LocalSend.LocalSend', 'LocalSend'], ['SumatraPDF.SumatraPDF', 'Sumatra PDF']]],
  ['Office and notes', 'Kantoor en notities', [['TheDocumentFoundation.LibreOffice', 'LibreOffice'], ['ONLYOFFICE.DesktopEditors', 'ONLYOFFICE'], ['Obsidian.Obsidian', 'Obsidian'], ['Joplin.Joplin', 'Joplin'], ['Notepad++.Notepad++', 'Notepad++']]],
  ['Chat and calls', 'Chatten en bellen', [['OpenWhisperSystems.Signal', 'Signal'], ['Telegram.TelegramDesktop', 'Telegram'], ['Discord.Discord', 'Discord'], ['Zoom.Zoom', 'Zoom'], ['Microsoft.Teams', 'Microsoft Teams']]],
  ['Photo, video and sound', 'Foto, video en geluid', [['GIMP.GIMP.3', 'GIMP'], ['KDE.Krita', 'Krita'], ['BlenderFoundation.Blender', 'Blender'], ['OBSProject.OBSStudio', 'OBS Studio'], ['HandBrake.HandBrake', 'HandBrake'], ['Audacity.Audacity', 'Audacity']]],
  ['Games', 'Games', [['Valve.Steam', 'Steam'], ['EpicGames.EpicGamesLauncher', 'Epic Games'], ['GOG.Galaxy', 'GOG Galaxy'], ['PrismLauncher.PrismLauncher', 'Prism Launcher']]],
  ['Handy on Windows', 'Handig in Windows', [['Microsoft.PowerToys', 'PowerToys'], ['voidtools.Everything', 'Everything'], ['ShareX.ShareX', 'ShareX'], ['Rufus.Rufus', 'Rufus'], ['CrystalDewWorld.CrystalDiskInfo', 'CrystalDiskInfo'], ['REALiX.HWiNFO', 'HWiNFO'], ['WinDirStat.WinDirStat', 'WinDirStat']]],
  ['Making and managing', 'Bouwen en beheren', [['Microsoft.VisualStudioCode', 'Visual Studio Code'], ['Git.Git', 'Git'], ['OpenJS.NodeJS.LTS', 'Node.js LTS'], ['Docker.DockerDesktop', 'Docker Desktop'], ['Microsoft.WindowsTerminal', 'Windows Terminal'], ['PuTTY.PuTTY', 'PuTTY'], ['WinSCP.WinSCP', 'WinSCP'], ['WireGuard.WireGuard', 'WireGuard'], ['Tailscale.Tailscale', 'Tailscale']]],
];

export const windowsApps = ({ apps, upgrade }, t) => lines(
  `# ${t('Install programs on Windows with winget, the package manager of Microsoft', 'Installeer programma’s op Windows met winget, het installatieprogramma van Microsoft')}`,
  `# ${t('Made on https://127.be. Read it before you run it.', 'Gemaakt op https://127.be. Lees het voor je het uitvoert.')}`,
  `# ${t('With this script you accept the terms of the programs below.', 'Met dit script ga je akkoord met de voorwaarden van de programma’s hieronder.')}`,
  '$apps = @(',
  apps.map((a, i) => `  '${a}'${i < apps.length - 1 ? ',' : ''}`),
  ')',
  'foreach ($app in $apps) {',
  '  Write-Host "== $app"',
  '  winget install --id $app --exact --source winget --accept-package-agreements --accept-source-agreements',
  '}',
  upgrade && [
    `# ${t('Update everything else winget knows on this PC', 'Werk al het andere bij dat winget op deze pc kent')}`,
    'winget upgrade --all --accept-package-agreements --accept-source-agreements',
  ],
);

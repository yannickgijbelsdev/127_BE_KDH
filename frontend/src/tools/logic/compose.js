// Docker Compose files for projects to run at home. Images, ports and folders come from the
// manual or repository of each project (`url`).

/** A value for a Compose file. A $ is doubled, because Compose reads it as a variable. */
export const yaml = (v) => JSON.stringify(String(v)).replace(/\$/g, '$$$$');

// port: what the visitor can change. inside: the port in the container.
// note: what to know before opening it, [English, Dutch].
export const PROJECTS = [
  { id: 'jellyfin', name: 'Jellyfin', group: 'media', en: 'Your own Netflix for films, series and music', nl: 'Je eigen Netflix voor films, series en muziek', url: 'https://jellyfin.org/docs/general/installation/container',
    image: 'jellyfin/jellyfin:latest', port: 8096, inside: 8096, volumes: ['jellyfin-config:/config', 'jellyfin-cache:/cache', './media:/media:ro'],
    note: ['Put your films and music in the media folder, then add them as a library.', 'Zet je films en muziek in de map media en voeg ze toe als bibliotheek.'] },
  { id: 'audiobookshelf', name: 'Audiobookshelf', group: 'media', en: 'Audiobooks and podcasts, with your place saved', nl: 'Luisterboeken en podcasts, en het onthoudt waar je zat', url: 'https://github.com/advplyr/audiobookshelf',
    image: 'ghcr.io/advplyr/audiobookshelf:latest', port: 13378, inside: 80, volumes: ['./audiobooks:/audiobooks', './podcasts:/podcasts', 'audiobookshelf-config:/config', 'audiobookshelf-metadata:/metadata'] },
  { id: 'freshrss', name: 'FreshRSS', group: 'media', en: 'All your news sites in one reader', nl: 'Al je nieuwssites in één lezer', url: 'https://github.com/FreshRSS/FreshRSS/tree/edge/Docker',
    image: 'freshrss/freshrss:latest', port: 8083, inside: 80, tz: true, env: { CRON_MIN: '3,33' }, volumes: ['freshrss-data:/var/www/FreshRSS/data', 'freshrss-extensions:/var/www/FreshRSS/extensions'] },
  { id: 'homeassistant', name: 'Home Assistant', group: 'home', en: 'Lights, heating and sensors in one app', nl: 'Lampen, verwarming en sensoren in één app', url: 'https://www.home-assistant.io/installation/linux',
    image: 'ghcr.io/home-assistant/home-assistant:stable', fixed: 8123, tz: true, extra: ['network_mode: host', 'privileged: true', 'stop_grace_period: 60s'], volumes: ['./homeassistant:/config', '/etc/localtime:/etc/localtime:ro', '/run/dbus:/run/dbus:ro'],
    note: ['Uses the network of the server itself, so it can find your devices. Add-ons need Home Assistant OS.', 'Gebruikt het netwerk van de server zelf, zodat het je apparaten vindt. Voor add-ons heb je Home Assistant OS nodig.'] },
  { id: 'nodered', name: 'Node-RED', group: 'home', en: 'Build automations by drawing them', nl: 'Bouw automatiseringen door ze te tekenen', url: 'https://nodered.org/docs/getting-started/docker',
    image: 'nodered/node-red:latest', port: 1880, inside: 1880, tz: true, volumes: ['nodered-data:/data'],
    note: ['Has no login at first. Keep it inside your own network.', 'Heeft in het begin geen login. Houd het binnen je eigen netwerk.'] },
  { id: 'mealie', name: 'Mealie', group: 'home', en: 'Recipe book that reads recipes from websites', nl: 'Kookboek dat recepten van websites overneemt', url: 'https://docs.mealie.io/documentation/getting-started/installation/sqlite/',
    image: 'ghcr.io/mealie-recipes/mealie:latest', port: 9925, inside: 9000, tz: true, address: 'BASE_URL', env: { ALLOW_SIGNUP: 'false' }, volumes: ['mealie-data:/app/data'],
    note: ['First login: changeme@example.com with password MyPassword. Change both at once.', 'Eerste login: changeme@example.com met wachtwoord MyPassword. Verander ze meteen.'] },
  { id: 'actual', name: 'Actual Budget', group: 'home', en: 'Household budget that stays with you', nl: 'Huishoudbudget dat bij jou blijft', url: 'https://actualbudget.org/docs/install/docker',
    image: 'actualbudget/actual-server:latest', port: 5006, inside: 5006, volumes: ['actual-data:/data'],
    note: ['From another computer it only opens over https.', 'Vanaf een andere computer opent het alleen via https.'] },
  { id: 'pihole', name: 'Pi-hole', group: 'network', en: 'Blocks ads for every device at home', nl: 'Blokkeert reclame op elk toestel in huis', url: 'https://github.com/pi-hole/docker-pi-hole',
    image: 'pihole/pihole:latest', port: 8081, inside: 80, path: '/admin', ports: ['53:53/tcp', '53:53/udp'], tz: true, env: { FTLCONF_dns_listeningMode: 'ALL' }, volumes: ['pihole-data:/etc/pihole'],
    note: ['Choose a password with: docker compose exec pihole pihole setpassword. Then set the server as DNS in your router. On Ubuntu port 53 is often taken by systemd-resolved.', 'Kies een wachtwoord met: docker compose exec pihole pihole setpassword. Stel daarna de server in als DNS in je router. Op Ubuntu is poort 53 vaak bezet door systemd-resolved.'] },
  { id: 'uptimekuma', name: 'Uptime Kuma', group: 'network', en: 'Warns you when a website or server is down', nl: 'Waarschuwt je als een website of server plat ligt', url: 'https://github.com/louislam/uptime-kuma',
    image: 'louislam/uptime-kuma:2', port: 3001, inside: 3001, volumes: ['uptimekuma-data:/app/data'] },
  { id: 'npm', name: 'Nginx Proxy Manager', group: 'network', en: 'Your projects on your own domain, with https', nl: 'Je projecten op je eigen domein, met https', url: 'https://nginxproxymanager.com/setup/',
    image: 'jc21/nginx-proxy-manager:2', port: 81, inside: 81, ports: ['80:80', '443:443'], tz: true, volumes: ['npm-data:/data', 'npm-letsencrypt:/etc/letsencrypt'],
    note: ['Reach the other projects by their name and inside port, such as http://jellyfin:8096.', 'Je bereikt de andere projecten met hun naam en binnenpoort, zoals http://jellyfin:8096.'] },
  { id: 'homepage', name: 'Homepage', group: 'network', en: 'Start page with all your projects', nl: 'Startpagina met al je projecten', url: 'https://gethomepage.dev/installation/docker/',
    image: 'ghcr.io/gethomepage/homepage:latest', port: 3000, inside: 3000, address: 'HOMEPAGE_ALLOWED_HOSTS', hostOnly: true, volumes: ['./homepage:/app/config'] },
  { id: 'portainer', name: 'Portainer', group: 'network', en: 'Manage your containers in the browser', nl: 'Beheer je containers in de browser', url: 'https://docs.portainer.io/start/install-ce/server/docker/linux',
    image: 'portainer/portainer-ce:lts', port: 9443, inside: 9443, https: true, volumes: ['/var/run/docker.sock:/var/run/docker.sock', 'portainer-data:/data'],
    note: ['Gets full control over Docker, and so over the server. Make your account right after starting.', 'Krijgt volledige controle over Docker, en dus over de server. Maak je account meteen na het starten.'] },
  { id: 'vaultwarden', name: 'Vaultwarden', group: 'tools', en: 'Password vault for the Bitwarden apps', nl: 'Wachtwoordkluis voor de apps van Bitwarden', url: 'https://github.com/dani-garcia/vaultwarden',
    image: 'vaultwarden/server:latest', port: 8082, inside: 80, local: true, volumes: ['vaultwarden-data:/data'],
    note: ['Only works over https, so put Nginx Proxy Manager in front. It is reachable from the server only. Back up its data.', 'Werkt alleen via https, dus zet er Nginx Proxy Manager voor. Het is alleen vanaf de server zelf bereikbaar. Maak back-ups van de data.'] },
  { id: 'stirling', name: 'Stirling PDF', group: 'tools', en: 'Every PDF tool on your own server', nl: 'Alle PDF-tools op je eigen server', url: 'https://docs.stirlingpdf.com/',
    image: 'stirlingtools/stirling-pdf:latest', port: 8084, inside: 8080, volumes: ['stirling-configs:/configs'] },
  { id: 'syncthing', name: 'Syncthing', group: 'tools', en: 'Keeps folders the same on all your devices', nl: 'Houdt mappen gelijk op al je toestellen', url: 'https://github.com/syncthing/syncthing/blob/main/README-Docker.md',
    image: 'syncthing/syncthing:latest', port: 8384, inside: 8384, ports: ['22000:22000/tcp', '22000:22000/udp', '21027:21027/udp'], env: { PUID: '1000', PGID: '1000' }, volumes: ['./syncthing:/var/syncthing'],
    note: ['Set a password in the settings right away.', 'Stel meteen een wachtwoord in bij de instellingen.'] },
  { id: 'excalidraw', name: 'Excalidraw', group: 'tools', en: 'Whiteboard for sketches and diagrams', nl: 'Whiteboard voor schetsen en schema’s', url: 'https://github.com/excalidraw/excalidraw',
    image: 'excalidraw/excalidraw:latest', port: 8085, inside: 80, volumes: [],
    note: ['Drawings stay in your browser, not on the server.', 'Tekeningen blijven in je browser, niet op de server.'] },
  { id: 'ai', name: 'Open WebUI + Ollama', group: 'make', en: 'Your own AI chat, without the cloud', nl: 'Je eigen AI-chat, zonder cloud', url: 'https://github.com/open-webui/open-webui',
    image: 'ghcr.io/open-webui/open-webui:main', port: 3002, inside: 8080, env: { OLLAMA_BASE_URL: 'http://ollama:11434' }, volumes: ['openwebui-data:/app/backend/data'], service: 'open-webui', needs: { ollama: { image: 'ollama/ollama:latest', volumes: ['ollama-data:/root/.ollama'] } },
    note: ['Download a model first, such as: docker compose exec ollama ollama pull gemma3. Count on 8 GB of memory.', 'Download eerst een model, zoals: docker compose exec ollama ollama pull gemma3. Reken op 8 GB geheugen.'] },
  { id: 'n8n', name: 'n8n', group: 'make', en: 'Connect apps and automate work', nl: 'Koppel apps en automatiseer werk', url: 'https://docs.n8n.io/hosting/installation/docker/',
    image: 'n8nio/n8n:latest', port: 5678, inside: 5678, tz: true, env: { N8N_SECURE_COOKIE: 'false' }, volumes: ['n8n-data:/home/node/.n8n'],
    note: ['N8N_SECURE_COOKIE is off so it opens without https at home. Remove that line once you use https.', 'N8N_SECURE_COOKIE staat uit zodat het thuis zonder https opent. Haal die regel weg zodra je https gebruikt.'] },
  { id: 'gitea', name: 'Gitea', group: 'make', en: 'Your own GitHub for code', nl: 'Je eigen GitHub voor code', url: 'https://docs.gitea.com/installation/install-with-docker',
    image: 'gitea/gitea:1', port: 3003, inside: 3000, ports: ['2222:22'], volumes: ['gitea-data:/data'] },
];

export const PROJECT_GROUPS = [
  ['media', 'Watch, listen and read', 'Kijken, luisteren en lezen'],
  ['home', 'At home', 'In huis'],
  ['network', 'Network and overview', 'Netwerk en overzicht'],
  ['tools', 'Handy tools', 'Handige tools'],
  ['make', 'Making things', 'Zelf maken'],
];

export const portOf = (p, ports) => p.fixed || Number(ports[p.id] ?? p.port);

/** Outside ports used by more than one project, or that cannot exist. */
export const portProblems = (chosen, ports) => {
  const seen = new Map();
  const add = (key, name) => seen.set(key, [...(seen.get(key) || []), name]);
  const wrong = [];
  chosen.forEach((p) => {
    const own = portOf(p, ports);
    if (!Number.isInteger(own) || own < 1 || own > 65535) wrong.push(p.name);
    else add(`${own}/tcp`, p.name);
    (p.ports || []).forEach((x) => { const [map, kind = 'tcp'] = x.split('/'); add(`${map.split(':')[0]}/${kind}`, p.name); });
  });
  return { wrong, double: [...seen].filter(([, names]) => names.length > 1).map(([port, names]) => ({ port: port.split('/')[0], names })) };
};

export const addressOf = (p, host, ports) => `${p.https ? 'https' : 'http'}://${p.local ? 'localhost' : host}:${portOf(p, ports)}${p.path || ''}`;

const service = (name, { image, comment, ports = [], env = {}, volumes = [], extra = [], needs = [] }) => [
  ...(comment ? [`  # ${comment}`] : []),
  `  ${name}:`,
  `    image: ${image}`,
  '    restart: unless-stopped',
  ...extra.map((l) => `    ${l}`),
  ...(needs.length ? ['    depends_on:', ...needs.map((n) => `      - ${n}`)] : []),
  ...(ports.length ? ['    ports:', ...ports.map((p) => `      - ${yaml(p)}`)] : []),
  ...(Object.keys(env).length ? ['    environment:', ...Object.entries(env).map(([k, v]) => `      ${k}: ${yaml(v)}`)] : []),
  ...(volumes.length ? ['    volumes:', ...volumes.map((v) => `      - ${v}`)] : []),
];

export const composeFile = ({ ids, host, timeZone, ports }, t) => {
  const chosen = PROJECTS.filter((p) => ids.includes(p.id));
  const services = [];
  const named = [];
  chosen.forEach((p) => {
    const own = portOf(p, ports);
    const env = { ...(p.tz && { TZ: timeZone }), ...(p.address && { [p.address]: p.hostOnly ? `${host}:${own}` : addressOf(p, host, ports) }), ...p.env };
    const needs = Object.entries(p.needs || {});
    services.push(service(p.service || p.id, {
      image: p.image,
      comment: `${p.name}: ${addressOf(p, host, ports)}`,
      ports: [...(p.fixed ? [] : [`${p.local ? '127.0.0.1:' : ''}${own}:${p.inside}`]), ...(p.ports || [])],
      env, volumes: p.volumes, extra: p.extra, needs: needs.map(([n]) => n),
    }));
    needs.forEach(([n, s]) => services.push(service(n, s)));
    [...p.volumes, ...needs.flatMap(([, s]) => s.volumes)].forEach((v) => { const from = v.split(':')[0]; if (!/^[./]/.test(from)) named.push(from); });
  });
  return `${[
    `# ${t('Made on https://127.be. Save as compose.yaml in an empty folder.', 'Gemaakt op https://127.be. Bewaar als compose.yaml in een lege map.')}`,
    `# ${t('Start: docker compose up -d. Stop: docker compose down.', 'Starten: docker compose up -d. Stoppen: docker compose down.')}`,
    `# ${t('Update: docker compose pull && docker compose up -d', 'Bijwerken: docker compose pull && docker compose up -d')}`,
    'services:',
    services.map((s) => s.join('\n')).join('\n\n'),
    ...(named.length ? ['', 'volumes:', ...named.map((n) => `  ${n}:`)] : []),
  ].join('\n')}\n`;
};

// The image explains every setting at https://docker-minecraft-server.readthedocs.io/
export const minecraftFile = ({ type, version, memory, port, motd, players, difficulty, mode, whitelist, ops }, t) => {
  const names = (s) => s.split(/[\s,;]+/).filter(Boolean).join(',');
  const env = {
    EULA: 'TRUE',
    TYPE: type,
    VERSION: version || 'LATEST',
    MEMORY: `${memory}G`,
    MOTD: motd,
    MAX_PLAYERS: players,
    DIFFICULTY: difficulty,
    MODE: mode,
    ...(names(whitelist) && { WHITELIST: names(whitelist) }),
    ...(names(ops) && { OPS: names(ops) }),
  };
  return `${[
    `# ${t('Made on https://127.be. Save as compose.yaml in an empty folder and start with: docker compose up -d', 'Gemaakt op https://127.be. Bewaar als compose.yaml in een lege map en start met: docker compose up -d')}`,
    `# ${t('EULA: TRUE means you agree with https://www.minecraft.net/eula', 'EULA: TRUE betekent dat je akkoord gaat met https://www.minecraft.net/eula')}`,
    'services:',
    ...service('minecraft', { image: 'itzg/minecraft-server:latest', extra: ['tty: true', 'stdin_open: true', 'stop_grace_period: 60s'], ports: [`${port}:25565`], env, volumes: ['./data:/data'] }),
  ].join('\n')}\n`;
};
export const isMinecraftVersion = (s) => !s || /^\d{1,2}\.\d{1,2}(\.\d{1,2})?$/.test(s);
export const arePlayerNames = (s) => s.split(/[\s,;]+/).filter(Boolean).every((n) => /^[A-Za-z0-9_]{2,16}$/.test(n));

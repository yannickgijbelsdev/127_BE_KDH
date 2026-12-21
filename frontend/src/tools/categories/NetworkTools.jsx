import React, { useState, useMemo } from 'react';
import { Field, Input, Output, sub, CopyBtn } from '../ui';
import { useT } from '../../lib/i18n';

const ipToLong = (ip) => ip.split('.').reduce((a, o) => (a << 8) + (parseInt(o, 10) & 255), 0) >>> 0;
const longToIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');

const calc = (ip, cidr) => {
  const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const net = (ipToLong(ip) & mask) >>> 0;
  const bc = (net | (~mask >>> 0)) >>> 0;
  const hosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : (bc - net - 1);
  return { Netmask: longToIp(mask), Network: longToIp(net), Broadcast: longToIp(bc), 'First host': longToIp(cidr >= 31 ? net : net + 1), 'Last host': longToIp(cidr >= 31 ? bc : bc - 1), 'Usable hosts': hosts, 'Total addresses': Math.pow(2, 32 - cidr) };
};

const NL = { Netmask: 'Netmasker', Network: 'Netwerk', 'First host': 'Eerste host', 'Last host': 'Laatste host', 'Usable hosts': 'Bruikbare hosts', 'Total addresses': 'Totaal aantal adressen' };

const Res = ({ rows }) => {
  const t = useT();
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><CopyBtn text={Object.entries(rows).map(([k, v]) => `${k}: ${v}`).join('\n')} testid="net-copy" /></div>
      <div className="grid grid-cols-2 gap-3">{Object.entries(rows).map(([k, v]) => <div key={k} className="rounded-xl p-3" style={sub}><p className="text-xs text-white text-opacity-60">{t(k, NL[k] || k)}</p><p className="text-sm text-[#cfe1ff] font-mono" data-testid={`net-${k}`}>{String(v)}</p></div>)}</div>
    </div>
  );
};

export const IpCalculator = () => {
  const t = useT();
  const [ip, setIp] = useState('192.168.1.10'); const [cidr, setCidr] = useState('24');
  const rows = useMemo(() => { try { const c = Math.max(0, Math.min(32, parseInt(cidr, 10))); return calc(ip, c); } catch (e) { return null; } }, [ip, cidr]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3"><div className="col-span-2"><Field label="IP address"><Input value={ip} onChange={setIp} testid="ip-input" /></Field></div><Field label="CIDR /"><Input value={cidr} onChange={setCidr} testid="ip-cidr" /></Field></div>
      {rows ? <Res rows={rows} /> : <p className="text-red-300 text-sm">{t('Invalid input', 'Ongeldige invoer')}</p>}
    </div>
  );
};

export const SubnetCalculator = () => {
  const t = useT();
  const [input, setInput] = useState('10.0.0.0/22');
  const rows = useMemo(() => { try { const [ip, c] = input.split('/'); return calc(ip.trim(), parseInt(c, 10)); } catch (e) { return null; } }, [input]);
  return (
    <div className="space-y-4">
      <Field label={t('CIDR notation', 'CIDR-notatie')}><Input value={input} onChange={setInput} placeholder="10.0.0.0/22" testid="subnet-input" /></Field>
      {rows ? <Res rows={rows} /> : <p className="text-red-300 text-sm">{t('Invalid CIDR', 'Ongeldige CIDR')}</p>}
    </div>
  );
};

const PORTS = { 20: 'FTP data', 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 67: 'DHCP', 80: 'HTTP', 110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 445: 'SMB', 3306: 'MySQL', 3389: 'RDP', 5432: 'PostgreSQL', 6379: 'Redis', 8080: 'HTTP alt', 27017: 'MongoDB' };
export const PortLookup = () => {
  const [q, setQ] = useState('');
  const list = Object.entries(PORTS).filter(([p, s]) => !q || p.includes(q) || s.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <Field label="Search port or service"><Input value={q} onChange={setQ} placeholder="443, ssh, mysql..." testid="port-search" /></Field>
      <div className="space-y-2">{list.map(([p, s]) => <div key={p} className="rounded-xl p-3 flex gap-4" style={sub}><span className="text-[#8ab4f8] font-mono font-bold w-16">{p}</span><span className="text-white">{s}</span></div>)}</div>
    </div>
  );
};

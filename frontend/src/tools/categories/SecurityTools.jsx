import React, { useState } from 'react';
import { Field, TextArea, Input, Btn, Output, CopyBtn, Label, sub } from '../ui';
import { useT } from '../../lib/i18n';

const Wrap = ({ children }) => <div className="space-y-4">{children}</div>;
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// compact MD5
function md5(str) {
  function rl(n, c) { return (n << c) | (n >>> (32 - c)); }
  function cmn(q, a, b, x, s, t) { a = (((a + q) | 0) + ((x + t) | 0)) | 0; return (((rl(a, s)) + b) | 0); }
  function ff(a,b,c,d,x,s,t){return cmn((b&c)|(~b&d),a,b,x,s,t);}
  function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&~d),a,b,x,s,t);}
  function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t);}
  function ii(a,b,c,d,x,s,t){return cmn(c^(b|~d),a,b,x,s,t);}
  function toBytes(s){const b=[];for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c<128)b.push(c);else if(c<2048){b.push(192|(c>>6),128|(c&63));}else{b.push(224|(c>>12),128|((c>>6)&63),128|(c&63));}}return b;}
  const bytes = toBytes(str); const n = bytes.length;
  const words = []; for (let i = 0; i < n; i++) words[i >> 2] = (words[i >> 2] || 0) | (bytes[i] << ((i % 4) * 8));
  words[n >> 2] = (words[n >> 2] || 0) | (0x80 << ((n % 4) * 8));
  const bits = n * 8; const len = (((n + 8) >> 6) + 1) * 16; while (words.length < len) words.push(0);
  words[len - 2] = bits; words[len - 1] = 0;
  let a=1732584193,b=-271733879,c=-1732584194,d=271733878;
  for (let i = 0; i < len; i += 16) {
    const oa=a,ob=b,oc=c,od=d; const x=words.slice(i,i+16); const g=(k)=>x[k]||0;
    a=ff(a,b,c,d,g(0),7,-680876936);d=ff(d,a,b,c,g(1),12,-389564586);c=ff(c,d,a,b,g(2),17,606105819);b=ff(b,c,d,a,g(3),22,-1044525330);
    a=ff(a,b,c,d,g(4),7,-176418897);d=ff(d,a,b,c,g(5),12,1200080426);c=ff(c,d,a,b,g(6),17,-1473231341);b=ff(b,c,d,a,g(7),22,-45705983);
    a=ff(a,b,c,d,g(8),7,1770035416);d=ff(d,a,b,c,g(9),12,-1958414417);c=ff(c,d,a,b,g(10),17,-42063);b=ff(b,c,d,a,g(11),22,-1990404162);
    a=ff(a,b,c,d,g(12),7,1804603682);d=ff(d,a,b,c,g(13),12,-40341101);c=ff(c,d,a,b,g(14),17,-1502002290);b=ff(b,c,d,a,g(15),22,1236535329);
    a=gg(a,b,c,d,g(1),5,-165796510);d=gg(d,a,b,c,g(6),9,-1069501632);c=gg(c,d,a,b,g(11),14,643717713);b=gg(b,c,d,a,g(0),20,-373897302);
    a=gg(a,b,c,d,g(5),5,-701558691);d=gg(d,a,b,c,g(10),9,38016083);c=gg(c,d,a,b,g(15),14,-660478335);b=gg(b,c,d,a,g(4),20,-405537848);
    a=gg(a,b,c,d,g(9),5,568446438);d=gg(d,a,b,c,g(14),9,-1019803690);c=gg(c,d,a,b,g(3),14,-187363961);b=gg(b,c,d,a,g(8),20,1163531501);
    a=gg(a,b,c,d,g(13),5,-1444681467);d=gg(d,a,b,c,g(2),9,-51403784);c=gg(c,d,a,b,g(7),14,1735328473);b=gg(b,c,d,a,g(12),20,-1926607734);
    a=hh(a,b,c,d,g(5),4,-378558);d=hh(d,a,b,c,g(8),11,-2022574463);c=hh(c,d,a,b,g(11),16,1839030562);b=hh(b,c,d,a,g(14),23,-35309556);
    a=hh(a,b,c,d,g(1),4,-1530992060);d=hh(d,a,b,c,g(4),11,1272893353);c=hh(c,d,a,b,g(7),16,-155497632);b=hh(b,c,d,a,g(10),23,-1094730640);
    a=hh(a,b,c,d,g(13),4,681279174);d=hh(d,a,b,c,g(0),11,-358537222);c=hh(c,d,a,b,g(3),16,-722521979);b=hh(b,c,d,a,g(6),23,76029189);
    a=hh(a,b,c,d,g(9),4,-640364487);d=hh(d,a,b,c,g(12),11,-421815835);c=hh(c,d,a,b,g(15),16,530742520);b=hh(b,c,d,a,g(2),23,-995338651);
    a=ii(a,b,c,d,g(0),6,-198630844);d=ii(d,a,b,c,g(7),10,1126891415);c=ii(c,d,a,b,g(14),15,-1416354905);b=ii(b,c,d,a,g(5),21,-57434055);
    a=ii(a,b,c,d,g(12),6,1700485571);d=ii(d,a,b,c,g(3),10,-1894986606);c=ii(c,d,a,b,g(10),15,-1051523);b=ii(b,c,d,a,g(1),21,-2054922799);
    a=ii(a,b,c,d,g(8),6,1873313359);d=ii(d,a,b,c,g(15),10,-30611744);c=ii(c,d,a,b,g(6),15,-1560198380);b=ii(b,c,d,a,g(13),21,1309151649);
    a=ii(a,b,c,d,g(4),6,-145523070);d=ii(d,a,b,c,g(11),10,-1120210379);c=ii(c,d,a,b,g(2),15,718787259);b=ii(b,c,d,a,g(9),21,-343485551);
    a=(a+oa)|0;b=(b+ob)|0;c=(c+oc)|0;d=(d+od)|0;
  }
  const hex = (nn) => { let s=''; for (let i=0;i<4;i++){s+=('0'+((nn>>(i*8))&255).toString(16)).slice(-2);} return s; };
  return hex(a)+hex(b)+hex(c)+hex(d);
}

async function sha(algo, str) {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const HashGenerator = () => {
  const [text, setText] = useState('hello world');
  const [res, setRes] = useState({});
  React.useEffect(() => { (async () => {
    setRes({ MD5: md5(text), 'SHA-1': await sha('SHA-1', text), 'SHA-256': await sha('SHA-256', text), 'SHA-512': await sha('SHA-512', text) });
  })(); }, [text]);
  return (
    <div className="space-y-4">
      <Field label="Text"><TextArea value={text} onChange={setText} rows={4} testid="hash-input" /></Field>
      {Object.entries(res).map(([k, v]) => (
        <div key={k} className="rounded-xl p-3 flex items-center justify-between gap-3" style={sub}>
          <div className="min-w-0"><p className="text-xs text-white text-opacity-60">{k}</p><p className="text-sm text-[#cfe1ff] font-mono break-all" data-testid={`hash-${k}`}>{v}</p></div>
          <CopyBtn text={v} testid={`hash-${k}-copy`} />
        </div>
      ))}
    </div>
  );
};

export const JwtGenerator = () => {
  const [payload, setPayload] = useState('{\n  "sub": "1234567890",\n  "name": "127"\n}');
  const [secret, setSecret] = useState('your-256-bit-secret');
  const [alg, setAlg] = useState('HS256');
  const [out, setOut] = useState(''); const [err, setErr] = useState(false);
  const gen = async () => {
    try {
      const map = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' };
      const header = b64url(new TextEncoder().encode(JSON.stringify({ alg, typ: 'JWT' })));
      const body = b64url(new TextEncoder().encode(JSON.stringify(JSON.parse(payload))));
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: map[alg] }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${header}.${body}`));
      setOut(`${header}.${body}.${b64url(sig)}`); setErr(false);
    } catch (e) { setOut(e.message); setErr(true); }
  };
  return (
    <div className="space-y-4">
      <Field label="Payload (JSON)"><TextArea value={payload} onChange={setPayload} rows={6} testid="jwt-payload" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Secret"><Input value={secret} onChange={setSecret} testid="jwt-secret" /></Field>
        <Field label="Algorithm">
          <select value={alg} onChange={(e) => setAlg(e.target.value)} data-testid="jwt-alg" className="w-full rounded-full px-5 py-3 text-sm text-white outline-none" style={sub}>
            <option className="bg-[#11151f]">HS256</option><option className="bg-[#11151f]">HS384</option><option className="bg-[#11151f]">HS512</option>
          </select>
        </Field>
      </div>
      <div className="flex gap-3"><Btn onClick={gen} testid="jwt-generate">Generate JWT</Btn>{out && <CopyBtn text={out} testid="jwt-output-copy" />}</div>
      <Field label="Token"><Output value={out} error={err} testid="jwt-output" /></Field>
    </div>
  );
};

export const UuidGenerator = () => {
  const [list, setList] = useState([]);
  const gen = () => setList(Array.from({ length: 5 }, () => crypto.randomUUID()));
  React.useEffect(() => { gen(); }, []);
  return (
    <div className="space-y-4">
      <div className="flex gap-3"><Btn onClick={gen} testid="uuid-generate">Generate 5 UUIDs</Btn>{list.length > 0 && <CopyBtn text={list.join('\n')} testid="uuid-copy-all" />}</div>
      <div className="space-y-2">
        {list.map((u, i) => <div key={i} className="rounded-xl p-3 text-sm text-[#cfe1ff] font-mono flex justify-between items-center" style={sub} data-testid={`uuid-${i}`}>{u}<CopyBtn text={u} testid={`uuid-${i}-copy`} /></div>)}
      </div>
    </div>
  );
};

const strength = (pw) => {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26; if (/[A-Z]/.test(pw)) pool += 26; if (/[0-9]/.test(pw)) pool += 10; if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  const entropy = pw.length ? Math.round(pw.length * Math.log2(pool || 1)) : 0;
  const label = entropy < 40 ? 'Weak' : entropy < 70 ? 'Fair' : entropy < 100 ? 'Strong' : 'Very strong';
  return { entropy, label };
};

export const PasswordStrength = () => {
  const t = useT();
  const [pw, setPw] = useState('');
  const { entropy, label } = strength(pw);
  const pct = Math.min(100, entropy);
  const color = entropy < 40 ? '#ef4444' : entropy < 70 ? '#f59e0b' : entropy < 100 ? '#8ab4f8' : '#22c55e';
  return (
    <div className="space-y-4">
      <Field label="Password"><Input value={pw} onChange={setPw} placeholder={t('Type a password...', 'Typ een wachtwoord...')} testid="strength-input" /></Field>
      <div className="rounded-full h-3 overflow-hidden" style={sub}><div style={{ width: `${pct}%`, background: color, height: '100%', transition: 'all .3s' }} /></div>
      <div className="flex justify-between text-sm"><span className="text-white" data-testid="strength-label">{t(label, { Weak: 'Zwak', Fair: 'Matig', Strong: 'Sterk', 'Very strong': 'Zeer sterk' }[label])}</span><span className="text-white text-opacity-60">{t(`~${entropy} bits entropy`, `~${entropy} bits entropie`)}</span></div>
    </div>
  );
};

export const PasswordGeneratorTool = () => {
  const t = useT();
  const [len, setLen] = useState(16);
  const [opts, setOpts] = useState({ upper: true, lower: true, num: true, sym: true });
  const [pw, setPw] = useState('');
  const gen = () => {
    let set = ''; if (opts.lower) set += 'abcdefghijklmnopqrstuvwxyz'; if (opts.upper) set += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; if (opts.num) set += '0123456789'; if (opts.sym) set += '!@#$%^&*()-_=+[]{}';
    if (!set) return setPw('');
    const arr = crypto.getRandomValues(new Uint32Array(len));
    setPw([...arr].map((n) => set[n % set.length]).join(''));
  };
  React.useEffect(() => { gen(); /* eslint-disable-next-line */ }, [len, opts]);
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4 flex items-center justify-between gap-3" style={sub}><span className="text-[#cfe1ff] font-mono break-all" data-testid="pw-output">{pw}</span><CopyBtn text={pw} testid="pw-output-copy" /></div>
      <Field label={`${t('Length', 'Lengte')}: ${len}`}><input type="range" min="4" max="64" value={len} onChange={(e) => setLen(+e.target.value)} className="w-full" data-testid="pw-length" /></Field>
      <div className="flex flex-wrap gap-4 text-sm text-white">
        {['upper', 'lower', 'num', 'sym'].map((k) => (
          <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} data-testid={`pw-${k}`} />{{ upper: 'A-Z', lower: 'a-z', num: '0-9', sym: t('Symbols', 'Leestekens') }[k]}</label>
        ))}
      </div>
      <Btn onClick={gen} testid="pw-generate">{t('Regenerate', 'Nieuw wachtwoord')}</Btn>
    </div>
  );
};

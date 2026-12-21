import React, { useMemo, useState } from 'react';
import { Choice, Labeled, Note, Output, Stat, TextArea } from '../ui';
import { useLang, useT } from '../../lib/i18n';

const encode64 = (s) => btoa([...new TextEncoder().encode(s)].map((b) => String.fromCharCode(b)).join(''));
const decode64 = (s) => {
  const clean = s.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(clean), (c) => c.charCodeAt(0)));
};

const TwoWay = ({ id, encode, decode, badText, children, sample }) => {
  const t = useT();
  const [dir, setDir] = useState('encode');
  const [text, setText] = useState(sample);
  let out = ''; let err = false;
  try { out = text ? (dir === 'encode' ? encode(text) : decode(text)) : ''; } catch { out = badText; err = true; }
  return (
    <div className="space-y-4">
      <Choice label={t('Direction', 'Richting')} value={dir} onChange={(d) => { setDir(d); if (!err && out) setText(out); }} testid={`${id}-dir`} options={[['encode', t('Encode', 'Coderen')], ['decode', t('Decode', 'Decoderen')]]} />
      {children}
      <Labeled label={t('Your text', 'Je tekst')}><TextArea value={text} onChange={setText} rows={6} testid={`${id}-in`} /></Labeled>
      <Output value={out} error={err} testid={`${id}-out`} />
    </div>
  );
};

export const Base64Tool = () => {
  const t = useT();
  const [safe, setSafe] = useState(false);
  return (
    <TwoWay id="b64" sample="Hallo 127" encode={(s) => { const b = encode64(s); return safe ? b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b; }} decode={decode64} badText={t('This is not Base64 text.', 'Dit is geen Base64-tekst.')}>
      <label className="flex items-center gap-2 text-sm text-white"><input type="checkbox" checked={safe} onChange={(e) => setSafe(e.target.checked)} data-testid="b64-safe" />{t('Safe for web addresses (- and _ instead of + and /)', 'Geschikt voor webadressen (- en _ in plaats van + en /)')}</label>
    </TwoWay>
  );
};

export const UrlEncoder = () => {
  const t = useT();
  const [whole, setWhole] = useState(false);
  return (
    <TwoWay id="url" sample="café & thee?" encode={whole ? encodeURI : encodeURIComponent} decode={(s) => decodeURIComponent(s.replace(/\+/g, ' '))} badText={t('This text can not be decoded: a % is not followed by two valid digits.', 'Deze tekst kan niet worden gedecodeerd: na een % staan geen twee geldige cijfers.')}>
      <label className="flex items-center gap-2 text-sm text-white"><input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} data-testid="url-whole" />{t('It is a whole address (keep : / ? & and =)', 'Het is een volledig adres (laat : / ? & en = staan)')}</label>
    </TwoWay>
  );
};

export const JwtDecoder = () => {
  const t = useT();
  const lang = useLang();
  const [token, setToken] = useState('');
  const r = useMemo(() => {
    const parts = token.trim().replace(/^Bearer\s+/i, '').split('.');
    if (parts.length !== 3) return null;
    try { return { head: JSON.parse(decode64(parts[0])), body: JSON.parse(decode64(parts[1])) }; } catch { return null; }
  }, [token]);
  const date = (s) => new Date(s * 1000).toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'medium' });
  const time = (k) => (r?.body && Number.isFinite(r.body[k]) && Math.abs(r.body[k]) < 8.64e12 ? r.body[k] : null);
  const exp = time('exp');
  return (
    <div className="space-y-4">
      <Labeled label={t('Paste a JWT', 'Plak een JWT')}><TextArea value={token} onChange={setToken} rows={5} placeholder="eyJhbGciOi..." testid="jwt-in" /></Labeled>
      {token.trim() && !r && <p className="text-red-300 text-sm" role="alert" data-testid="jwt-error">{t('This is not a JWT: it needs three parts with a dot between them.', 'Dit is geen JWT: er horen drie delen in te staan met een punt ertussen.')}</p>}
      {r && (
        <>
          {(exp || time('iat')) && (
            <div className="grid sm:grid-cols-2 gap-3">
              {time('iat') && <Stat label={t('Made on', 'Gemaakt op')} value={date(time('iat'))} />}
              {exp && <Stat label={exp * 1000 < Date.now() ? t('Expired on', 'Verlopen op') : t('Valid until', 'Geldig tot')} value={date(exp)} testid="jwt-exp" />}
            </div>
          )}
          <div><p className="text-sm text-white text-opacity-70 mb-2">Header</p><Output value={JSON.stringify(r.head, null, 2)} testid="jwt-head" /></div>
          <div><p className="text-sm text-white text-opacity-70 mb-2">Payload</p><Output value={JSON.stringify(r.body, null, 2)} testid="jwt-body" /></div>
        </>
      )}
      <Note>{t('The token stays in your browser. The signature is not checked, so a readable token is not necessarily a genuine one.', 'De token blijft in je browser. De handtekening wordt niet gecontroleerd, dus een leesbare token is niet per se echt.')}</Note>
    </div>
  );
};

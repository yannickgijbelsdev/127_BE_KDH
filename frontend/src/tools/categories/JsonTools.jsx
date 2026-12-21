import React, { useState } from 'react';
import * as yaml from 'js-yaml';
import { Field, TextArea, Btn, Output, CopyBtn, Choice, Labeled } from '../ui';
import { useT } from '../../lib/i18n';
import { csvCell, parseCsv } from '../logic/csv';

const Wrap = ({ children }) => <div className="space-y-4">{children}</div>;

export const JsonYaml = () => {
  const [input, setInput] = useState('{\n  "name": "127",\n  "tools": 31\n}');
  const [out, setOut] = useState('');
  const [err, setErr] = useState(false);
  const toYaml = () => { try { setOut(yaml.dump(JSON.parse(input))); setErr(false); } catch (e) { setOut(e.message); setErr(true); } };
  const toJson = () => { try { setOut(JSON.stringify(yaml.load(input), null, 2)); setErr(false); } catch (e) { setOut(e.message); setErr(true); } };
  return (
    <Wrap>
      <Field label="Input"><TextArea value={input} onChange={setInput} testid="json-yaml-input" /></Field>
      <div className="flex gap-3"><Btn onClick={toYaml} testid="to-yaml-btn">JSON → YAML</Btn><Btn onClick={toJson} variant="secondary" testid="to-json-btn">YAML → JSON</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} error={err} testid="json-yaml-output" /></Field>
    </Wrap>
  );
};

const jsonToXml = (obj, name = 'root') => {
  if (obj === null || typeof obj !== 'object') return `<${name}>${obj}</${name}>`;
  if (Array.isArray(obj)) return obj.map((v) => jsonToXml(v, name)).join('');
  return `<${name}>${Object.entries(obj).map(([k, v]) => jsonToXml(v, k)).join('')}</${name}>`;
};
const xmlToObj = (node) => {
  const els = [...node.children];
  if (!els.length) return node.textContent;
  const o = {};
  els.forEach((el) => {
    const val = xmlToObj(el);
    if (o[el.tagName] !== undefined) { o[el.tagName] = [].concat(o[el.tagName], val); } else o[el.tagName] = val;
  });
  return o;
};

export const JsonXml = () => {
  const [input, setInput] = useState('{\n  "user": { "id": 1, "name": "Ada" }\n}');
  const [out, setOut] = useState('');
  const [err, setErr] = useState(false);
  const toXml = () => { try { setOut(jsonToXml(JSON.parse(input))); setErr(false); } catch (e) { setOut(e.message); setErr(true); } };
  const toJson = () => { try { const d = new DOMParser().parseFromString(input, 'application/xml'); if (d.querySelector('parsererror')) throw new Error('Invalid XML'); setOut(JSON.stringify(xmlToObj(d.documentElement), null, 2)); setErr(false); } catch (e) { setOut(e.message); setErr(true); } };
  return (
    <Wrap>
      <Field label="Input"><TextArea value={input} onChange={setInput} testid="json-xml-input" /></Field>
      <div className="flex gap-3"><Btn onClick={toXml} testid="to-xml-btn">JSON → XML</Btn><Btn onClick={toJson} variant="secondary" testid="to-json-btn">XML → JSON</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} error={err} testid="json-xml-output" /></Field>
    </Wrap>
  );
};

export const CsvJson = () => {
  const [input, setInput] = useState('name,role\nAda,dev\nAlan,ops');
  const [out, setOut] = useState('');
  const [err, setErr] = useState(false);
  const toJson = () => {
    try {
      const [head, ...rows] = parseCsv(input);
      const keys = head.map((s) => s.trim());
      const arr = rows.map((cells) => { return Object.fromEntries(keys.map((k, i) => [k, (cells[i] || '').trim()])); });
      setOut(JSON.stringify(arr, null, 2)); setErr(false);
    } catch (e) { setOut(e.message); setErr(true); }
  };
  const toCsv = () => {
    try {
      const arr = JSON.parse(input); const keys = [...new Set(arr.flatMap((o) => Object.keys(o)))];
      setOut([keys.map(csvCell).join(','), ...arr.map((o) => keys.map((k) => csvCell(o[k] ?? '')).join(','))].join('\n')); setErr(false);
    } catch (e) { setOut(e.message); setErr(true); }
  };
  return (
    <Wrap>
      <Field label="Input"><TextArea value={input} onChange={setInput} testid="csv-json-input" /></Field>
      <div className="flex gap-3"><Btn onClick={toJson} testid="to-json-btn">CSV → JSON</Btn><Btn onClick={toCsv} variant="secondary" testid="to-csv-btn">JSON → CSV</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} error={err} testid="csv-json-output" /></Field>
    </Wrap>
  );
};

const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);

export const JsonFormatter = () => {
  const t = useT();
  const [text, setText] = useState('{"name":"127","tools":["json","qr"],"free":true}');
  const [indent, setIndent] = useState('2');
  const [sorted, setSorted] = useState(false);
  let out = ''; let err = false;
  if (text.trim()) {
    try {
      const data = JSON.parse(text);
      out = JSON.stringify(sorted ? sortKeys(data) : data, null, indent === 'tab' ? '\t' : +indent);
    } catch (e) { out = `${t('This is not valid JSON.', 'Dit is geen geldige JSON.')}\n${e.message}`; err = true; }
  }
  return (
    <div className="space-y-4">
      <Labeled label="JSON"><TextArea value={text} onChange={setText} testid="jsonf-in" /></Labeled>
      <div className="flex flex-wrap items-center gap-4">
        <Choice label={t('Layout', 'Opmaak')} value={indent} onChange={setIndent} testid="jsonf-indent" options={[['2', t('2 spaces', '2 spaties')], ['4', t('4 spaces', '4 spaties')], ['tab', 'Tab'], ['0', t('On one line', 'Op één regel')]]} />
        <label className="flex items-center gap-2 text-sm text-white"><input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} data-testid="jsonf-sort" />{t('Sort the keys', 'Sorteer de sleutels')}</label>
      </div>
      <Output value={out} error={err} testid="jsonf-out" />
    </div>
  );
};

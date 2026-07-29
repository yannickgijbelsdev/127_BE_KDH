import React, { useState } from 'react';
import { format as sqlFormat } from 'sql-formatter';
import { html as beautifyHtml, css as beautifyCss, js as beautifyJs } from 'js-beautify';
import { Field, TextArea, Btn, Output, CopyBtn } from '../ui';

const Formatter = ({ sample, fn, testid }) => {
  const [input, setInput] = useState(sample);
  const [out, setOut] = useState(''); const [err, setErr] = useState(false);
  const run = () => { try { setOut(fn(input)); setErr(false); } catch (e) { setOut(e.message); setErr(true); } };
  return (
    <div className="space-y-4">
      <Field label="Input"><TextArea value={input} onChange={setInput} testid={`${testid}-input`} /></Field>
      <div className="flex gap-3"><Btn onClick={run} testid={`${testid}-run`}>Format</Btn>{out && <CopyBtn text={out} />}</div>
      <Field label="Output"><Output value={out} error={err} testid={`${testid}-output`} /></Field>
    </div>
  );
};

export const SqlFormatter = () => <Formatter testid="sql" sample="select id,name from users where id=1 order by name" fn={(s) => sqlFormat(s)} />;
export const HtmlFormatter = () => <Formatter testid="html" sample="<div><p>Hello</p><span>World</span></div>" fn={(s) => beautifyHtml(s, { indent_size: 2 })} />;
export const CssFormatter = () => <Formatter testid="css" sample="body{margin:0;padding:0}a{color:red}" fn={(s) => beautifyCss(s, { indent_size: 2 })} />;
export const JsFormatter = () => <Formatter testid="js" sample="function f(a,b){return a+b}" fn={(s) => beautifyJs(s, { indent_size: 2 })} />;

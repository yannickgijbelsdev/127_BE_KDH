import React from 'react';
import Link from 'next/link';
import { localPath } from '@/lib/lang';

/** Text of a tutorial: **bold** is something on the screen, `code` something to copy, [text](address) a link. */
const Rich = ({ text, lang }) => text.split(/(\*\*.+?\*\*|`.+?`|\[.+?\]\(.+?\))/).map((s, i) => {
  if (s.startsWith('**')) return <strong key={i}>{s.slice(2, -2)}</strong>;
  if (s.startsWith('`')) return <code key={i}>{s.slice(1, -1)}</code>;
  const link = /^\[(.+)\]\((.+)\)$/.exec(s);
  if (!link) return s;
  return link[2].startsWith('/')
    ? <Link key={i} href={localPath(lang, link[2])} prefetch={false}>{link[1]}</Link>
    : <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
});

export default Rich;

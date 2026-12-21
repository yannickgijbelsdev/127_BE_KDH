import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePath } from '@/lib/usePath';
import { ChevronDown } from 'lucide-react';
import { CATEGORIES, TOOLS, getTool } from '../tools/registry';

// Shown straight in the bar on wide screens; everything is in the Tools menu.
const QUICK = ['password-generator', 'pdf-merge', 'json-yaml', 'image-compressor'];

/** The header is split like the 127 logo, and its Tools menu lists every tool by category. */
const SiteHeader = ({ onSuggest }) => {
  const [open, setOpen] = useState(false);
  const pathname = usePath();
  const ref = useRef(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <header className="k-hdr" ref={ref}>
      <div className="k-hdr-in">
        <div className="k-hdr-part k-hdr-left">
          <Link href="/" className="k-logo" aria-label="127, home">
            <img src="/img/127-on-dark.svg" alt="" width="53" height="28" draggable="false" />
          </Link>
        </div>
        <div className="k-hdr-part k-hdr-right">
          <nav className="k-nav" aria-label="Menu">
            <button type="button" className="k-nav-tools" aria-expanded={open} aria-controls="k-menu" onClick={() => setOpen(!open)}>
              Tools <ChevronDown className="k-ico" aria-hidden="true" />
            </button>
            {QUICK.map(getTool).filter(Boolean).map((t) => (
              <Link key={t.id} className="k-quick" href={`/tools/${t.id}`} aria-current={pathname === `/tools/${t.id}` ? 'page' : undefined}>{t.name}</Link>
            ))}
          </nav>
          <button type="button" className="k-hdr-btn" onClick={onSuggest} data-testid="suggest-tool-button">Suggest a tool</button>
        </div>
      </div>

      {open && (
        <div id="k-menu" className="k-menu">
          <div className="k-menu-grid">
            {CATEGORIES.map((c) => {
              const items = TOOLS.filter((t) => t.category === c);
              if (!items.length) return null;
              return (
                <div key={c}>
                  <p className="k-menu-h">{c}</p>
                  <ul>
                    {items.map((t) => (
                      <li key={t.id}><Link prefetch={false} href={`/tools/${t.id}`} aria-current={pathname === `/tools/${t.id}` ? 'page' : undefined}>{t.name}</Link></li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="k-menu-foot"><Link href="/tools">See all {TOOLS.length} tools on one page</Link></p>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;

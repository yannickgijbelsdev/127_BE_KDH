import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/** The header is split by the amber slash, the way the slash splits the 127 logo. */
const SiteHeader = ({ onSuggest }) => {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('k-scrolled', scrolled);
    return () => root.classList.remove('k-scrolled');
  }, [scrolled]);

  return (
    <header className="k-hdr">
      <div className="k-hdr-in">
        <div className="k-hdr-part k-hdr-left">
          <Link to="/" className="k-logo" aria-label="127, home">
            <img src="/img/127-on-dark.svg" alt="" width="53" height="28" draggable="false" />
          </Link>
        </div>
        <span className="k-hdr-cut" aria-hidden="true" />
        <div className="k-hdr-part k-hdr-right">
          <nav className="k-nav" aria-label="Menu">
            <Link to="/tools" aria-current={pathname === '/tools' ? 'page' : undefined}>All tools</Link>
            <a className="k-hide-s" href="https://koodh.com" target="_blank" rel="noopener noreferrer">Koodh</a>
          </nav>
          <button type="button" className="k-hdr-btn" onClick={onSuggest} data-testid="suggest-tool-button">Suggest a tool</button>
        </div>
      </div>
    </header>
  );
};

export default SiteHeader;

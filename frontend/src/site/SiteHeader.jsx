import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/** The header is drawn like the logo: a dark slanted bar for "127" and, right next to it, the amber slash as the button. */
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
        <div className="k-hdr-bar">
          <Link to="/" className="k-logo" aria-label="127, home">
            <img src="/img/127-on-dark.svg" alt="" width="53" height="28" draggable="false" />
          </Link>
          <nav className="k-nav" aria-label="Menu">
            <Link to="/tools" aria-current={pathname === '/tools' ? 'page' : undefined}>All tools</Link>
            <a className="k-hide-s" href="https://koodh.com" target="_blank" rel="noopener noreferrer">Koodh</a>
          </nav>
        </div>
        <button type="button" className="k-hdr-slash" onClick={onSuggest} data-testid="suggest-tool-button">Suggest a tool</button>
      </div>
    </header>
  );
};

export default SiteHeader;

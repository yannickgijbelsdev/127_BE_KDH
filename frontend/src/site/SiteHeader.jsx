import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

/** Dark bar with the 127 logo; the amber button at its end is cut along the logo's slash. */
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
        <Link to="/" className="k-logo" aria-label="127, home">
          <img src="/img/127-on-dark.svg" alt="" width="53" height="28" draggable="false" />
        </Link>
        <nav className="k-nav" aria-label="Menu">
          <Link to="/tools" aria-current={pathname === '/tools' ? 'page' : undefined}>All tools</Link>
          <a className="k-hide-s" href="https://koodh.com" target="_blank" rel="noopener noreferrer">Koodh</a>
          <button type="button" className="k-btn k-btn-slash" onClick={onSuggest} data-testid="suggest-tool-button">Suggest a tool</button>
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;

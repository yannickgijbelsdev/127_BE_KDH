import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/** Koodh-style header: white over the blue frame, a frosted white pill once you scroll. */
const SiteHeader = ({ onSuggest }) => {
  const [scrolled, setScrolled] = useState(false);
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
          <img className="white" src="/img/127-white.png" alt="" draggable="false" />
          <img className="ink" src="/img/127-ink.png" alt="" draggable="false" />
        </Link>
        <nav className="k-nav" aria-label="Menu">
          <Link to="/tools">All tools</Link>
          <a className="k-hide-s" href="https://koodh.com" target="_blank" rel="noopener noreferrer">Koodh</a>
          <button type="button" className="k-btn" onClick={onSuggest} data-testid="suggest-tool-button">Suggest a tool</button>
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;

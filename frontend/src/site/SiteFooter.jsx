import React from 'react';
import { Link } from 'react-router-dom';
import { getTool } from '../tools/registry';

const POPULAR = ['password-generator', 'json-yaml', 'pdf-merge', 'image-compressor', 'dns-lookup', 'dead-pixel'];
import { openCookieSettings } from '../utils/consent';

const SiteFooter = ({ onSuggest }) => (
  <footer className="k-ftr">
    <div className="k-wrap k-ftr-in">
      <div>
        <p className="k-ftr-tag">Every tool you need. <em>On one page.</em></p>
        <p style={{ marginTop: 14 }}><a href="mailto:info@koodh.com">info@koodh.com</a></p>
      </div>
      <ul>
        {POPULAR.map(getTool).filter(Boolean).map((t) => <li key={t.id}><Link to={`/tools/${t.id}`}>{t.name}</Link></li>)}
      </ul>
      <ul>
        <li><Link to="/tools">All tools</Link></li>
        <li><button type="button" onClick={onSuggest}>Suggest a tool</button></li>
        <li><a href="https://koodh.com" target="_blank" rel="noopener noreferrer">koodh.com</a></li>
      </ul>
    </div>
    <div className="k-wrap k-ftr-big" aria-hidden="true"><img src="/img/127-on-light.svg" alt="" draggable="false" /></div>
    <div className="k-wrap k-ftr-legal">
      <span>© {new Date().getFullYear()} Koodh</span>
      <Link to="/privacy" data-testid="footer-privacy-link">Privacy policy</Link>
      <Link to="/terms" data-testid="footer-terms-link">Terms</Link>
      <button type="button" onClick={openCookieSettings} data-testid="footer-cookie-settings">Cookie settings</button>
      <a className="k-by" href="https://koodh.com" target="_blank" rel="noopener noreferrer" data-testid="footer-koodh-family">A website of the <img src="/img/koodh-wordmark.svg" alt="Koodh" width="282" height="76" /> family</a>
    </div>
  </footer>
);

export default SiteFooter;

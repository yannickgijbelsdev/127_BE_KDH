import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { isDecided, getPreferences, setPreferences } from '../utils/consent';
import '../site/popups.css';

const Switch = ({ on, onChange, testid, disabled, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    disabled={disabled}
    data-testid={testid}
    onClick={() => !disabled && onChange(!on)}
    className="k-sw"
  />
);

const Category = ({ title, desc, on, onChange, testid, disabled, badge }) => (
  <div className="k-ck-cat">
    <div>
      <b>{title}{badge && <span>{badge}</span>}</b>
      <p>{desc}</p>
    </div>
    <Switch on={on} onChange={onChange} testid={testid} disabled={disabled} label={title} />
  </div>
);

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [toolbox, setToolbox] = useState(false);
  const [general, setGeneral] = useState(false);

  const openWith = (prefs) => {
    setToolbox(prefs.toolbox);
    setGeneral(prefs.general);
    setVisible(true);
  };

  useEffect(() => {
    // Nothing optional is switched on until the visitor chooses it.
    if (!isDecided()) openWith({ toolbox: false, general: false });
    const onSettings = () => { setCustomize(true); openWith(getPreferences()); };
    window.addEventListener('opencookiesettings', onSettings);
    return () => window.removeEventListener('opencookiesettings', onSettings);
  }, []);

  if (!visible) return null;

  const close = () => { setVisible(false); setCustomize(false); };
  const save = (prefs) => { setPreferences(prefs); close(); };

  return (
    <section className="k-ck" role="dialog" aria-modal="false" aria-labelledby="k-ck-title" data-testid="cookie-banner">
      {isDecided() && <button type="button" className="k-dlg-x" onClick={close} aria-label="Close">
        <X size={18} />
      </button>}
      <div className="k-dlg-head">
        <h2 id="k-ck-title">Cookies on 127</h2>
      </div>
      <div className="k-ck-body">
        <p>
          We use one necessary cookie to remember your choice. With your permission we also remember your
          favourite tools and keep processed files in your browser for 24 hours, and we collect usage
          statistics to see which tools are used. You can change your choice at any time via Cookie settings
          at the bottom of every page. Read our{' '}
          <Link to="/privacy" data-testid="cookie-privacy-link">privacy policy</Link> and{' '}
          <Link to="/terms" data-testid="cookie-terms-link">terms</Link>.
        </p>

        {customize && (
          <div className="k-ck-cats" data-testid="cookie-preferences">
            <Category
              title="Strictly necessary"
              desc="Remembers your cookie choice."
              on
              onChange={() => {}}
              disabled
              badge="Always on"
              testid="cookie-toggle-necessary"
            />
            <Category
              title="Toolbox"
              desc="Remembers your favourite tools and keeps files you convert, compress or merge in your browser, deleted automatically after 24 hours. Stays on your device."
              on={toolbox}
              onChange={setToolbox}
              testid="cookie-toggle-toolbox"
            />
            <Category
              title="Usage statistics"
              desc="Sends us which pages and tools you open and your searches, with technical details such as IP address and browser. Never the content of your files or what you type into a tool."
              on={general}
              onChange={setGeneral}
              testid="cookie-toggle-general"
            />
          </div>
        )}

        <div className="k-ck-btns">
          <button type="button" className="k-pbtn k-pbtn-amber" onClick={() => save({ toolbox: true, general: true })} data-testid="cookie-accept-button">
            Accept all
          </button>
          <button type="button" className="k-pbtn k-pbtn-ink" onClick={() => save({ toolbox: false, general: false })} data-testid="cookie-decline-button">
            Decline all
          </button>
          {customize ? (
            <button type="button" className="k-pbtn k-pbtn-line" onClick={() => save({ toolbox, general })} data-testid="cookie-save-button">
              Save choices
            </button>
          ) : (
            <button type="button" className="k-pbtn k-pbtn-line" onClick={() => setCustomize(true)} data-testid="cookie-customize-button">
              Customize
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CookieBanner;

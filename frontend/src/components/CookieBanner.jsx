import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { isDecided, getPreferences, setPreferences } from '../utils/consent';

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
  const lang = useLang();
  const t = useT();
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
      {isDecided() && <button type="button" className="k-dlg-x" onClick={close} aria-label={t('Close', 'Sluiten')}>
        <X size={18} />
      </button>}
      <div className="k-dlg-head">
        <h2 id="k-ck-title">{t('Cookies on 127', 'Cookies op 127')}</h2>
      </div>
      <div className="k-ck-body">
        <p>
          {t('We use one necessary cookie to remember your choice. With your permission we also remember your favourite tools and keep processed files in your browser for 24 hours, and we collect usage statistics to see which tools are used. You can change your choice at any time via Cookie settings at the bottom of every page. Read our ',
            'We gebruiken één noodzakelijke cookie om je keuze te onthouden. Met jouw toestemming onthouden we ook je favoriete tools, bewaren we verwerkte bestanden 24 uur in je browser en houden we bij welke tools worden gebruikt. Je kan je keuze altijd aanpassen via Cookie-instellingen onderaan elke pagina. Lees ons ')}
          <Link href={localPath(lang, '/privacy')} data-testid="cookie-privacy-link">{t('privacy policy', 'privacybeleid')}</Link> {t('and', 'en de')}{' '}
          <Link href={localPath(lang, '/terms')} data-testid="cookie-terms-link">{t('terms', 'voorwaarden')}</Link>.
        </p>

        {customize && (
          <div className="k-ck-cats" data-testid="cookie-preferences">
            <Category
              title={t('Strictly necessary', 'Strikt noodzakelijk')}
              desc={t('Remembers your cookie choice.', 'Onthoudt je cookiekeuze.')}
              on
              onChange={() => {}}
              disabled
              badge={t('Always on', 'Altijd aan')}
              testid="cookie-toggle-necessary"
            />
            <Category
              title="Toolbox"
              desc={t('Remembers your favourite tools and keeps files you convert, compress or merge in your browser, deleted automatically after 24 hours. Stays on your device.', 'Onthoudt je favoriete tools en bewaart bestanden die je omzet, verkleint of samenvoegt in je browser. Na 24 uur worden ze automatisch gewist. Blijft op je toestel.')}
              on={toolbox}
              onChange={setToolbox}
              testid="cookie-toggle-toolbox"
            />
            <Category
              title={t('Usage statistics', 'Gebruiksstatistieken')}
              desc={t('Sends us which pages and tools you open and your searches, with technical details such as IP address and browser. Never the content of your files or what you type into a tool.', 'Stuurt ons welke pagina\'s en tools je opent en wat je zoekt, met technische gegevens zoals je IP-adres en browser. Nooit de inhoud van je bestanden of wat je in een tool typt.')}
              on={general}
              onChange={setGeneral}
              testid="cookie-toggle-general"
            />
          </div>
        )}

        <div className="k-ck-btns">
          <button type="button" className="k-pbtn k-pbtn-amber" onClick={() => save({ toolbox: true, general: true })} data-testid="cookie-accept-button">
            {t('Accept all', 'Alles accepteren')}
          </button>
          <button type="button" className="k-pbtn k-pbtn-ink" onClick={() => save({ toolbox: false, general: false })} data-testid="cookie-decline-button">
            {t('Decline all', 'Alles weigeren')}
          </button>
          {customize ? (
            <button type="button" className="k-pbtn k-pbtn-line" onClick={() => save({ toolbox, general })} data-testid="cookie-save-button">
              {t('Save choices', 'Keuze bewaren')}
            </button>
          ) : (
            <button type="button" className="k-pbtn k-pbtn-line" onClick={() => setCustomize(true)} data-testid="cookie-customize-button">
              {t('Customize', 'Aanpassen')}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CookieBanner;

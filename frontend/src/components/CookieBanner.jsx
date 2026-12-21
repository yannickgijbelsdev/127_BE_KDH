import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, Wrench, BarChart3 } from 'lucide-react';
import { isDecided, getPreferences, setPreferences } from '../utils/consent';

const Toggle = ({ on, onChange, testid, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={on}
    disabled={disabled}
    data-testid={testid}
    onClick={() => !disabled && onChange(!on)}
    className="relative w-11 h-6 rounded-full transition-colors shrink-0"
    style={{ background: on ? 'rgba(150,180,255,0.7)' : 'rgba(255,255,255,0.15)', opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
  >
    <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform" style={{ transform: on ? 'translateX(20px)' : 'translateX(0)' }} />
  </button>
);

const Category = ({ icon: Icon, title, desc, on, onChange, testid, disabled, badge }) => (
  <div className="flex items-start gap-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
    <Icon className="w-4 h-4 text-[#8ab4f8] mt-0.5 shrink-0" />
    <div className="flex-1">
      <p className="text-white text-sm font-medium flex items-center gap-2">
        {title}
        {badge && <span className="text-[10px] uppercase tracking-wide text-white text-opacity-40">{badge}</span>}
      </p>
      <p className="text-white text-opacity-50 text-xs mt-0.5 leading-relaxed">{desc}</p>
    </div>
    <Toggle on={on} onChange={onChange} testid={testid} disabled={disabled} />
  </div>
);

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [toolbox, setToolbox] = useState(true);
  const [general, setGeneral] = useState(true);

  const openWith = (prefs) => {
    setToolbox(prefs.toolbox);
    setGeneral(prefs.general);
    setVisible(true);
  };

  useEffect(() => {
    if (!isDecided()) openWith({ toolbox: true, general: true });
    const onSettings = () => { setCustomize(true); openWith(getPreferences()); };
    window.addEventListener('opencookiesettings', onSettings);
    return () => window.removeEventListener('opencookiesettings', onSettings);
  }, []);

  if (!visible) return null;

  const close = () => { setVisible(false); setCustomize(false); };
  const save = (prefs) => { setPreferences(prefs); close(); };

  return (
    <div
      className="fixed bottom-4 left-4 z-[60] w-[calc(100%-2rem)] max-w-xl rounded-[22px] p-5"
      style={{ background: 'rgba(11,15,25,0.95)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', border: '1px solid rgba(247,249,253,0.1)', boxShadow: '0 30px 60px -24px rgba(0,0,0,0.6)', fontFamily: '"Poppins", system-ui, sans-serif' }}
      data-testid="cookie-banner"
    >
      <div className="flex items-start gap-3">
        <Cookie className="w-5 h-5 text-[#ffb224] shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-white text-sm leading-relaxed">
            We use strictly-necessary cookies and local browser storage only. Choose which categories to allow.
            Nothing is sent to a server for the toolbox tools. Read our{' '}
            <Link to="/privacy" className="text-[#ffb224] underline" data-testid="cookie-privacy-link">Privacy Policy</Link>{' '}
            and{' '}
            <Link to="/terms" className="text-[#ffb224] underline" data-testid="cookie-terms-link">Terms</Link>.
          </p>

          {customize && (
            <div className="mt-4" data-testid="cookie-preferences">
              <Category
                icon={Cookie}
                title="Strictly necessary"
                desc="Remembers your cookie choice. Always on."
                on
                onChange={() => {}}
                disabled
                badge="Always on"
                testid="cookie-toggle-necessary"
              />
              <Category
                icon={Wrench}
                title="Developer Toolbox cookies"
                desc="Remembers your favorite tools and temporarily keeps files you convert, compress or merge (auto-deleted after 24 hours). Fully local."
                on={toolbox}
                onChange={setToolbox}
                testid="cookie-toggle-toolbox"
              />
              <Category
                icon={BarChart3}
                title="Regular cookies"
                desc="Privacy-respecting, aggregated usage analytics to see which tools are popular. Never includes your files or inputs."
                on={general}
                onChange={setGeneral}
                testid="cookie-toggle-general"
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-4">
            <button
              onClick={() => save({ toolbox: true, general: true })}
              data-testid="cookie-accept-button"
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all"
              style={{ background: 'linear-gradient(180deg, #ffc552, #f99a0c)', color: '#0b0f19', fontWeight: 600, border: 0 }}
              onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.2)')}
              onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
            >
              Accept all
            </button>

            {customize ? (
              <button
                onClick={() => save({ toolbox, general })}
                data-testid="cookie-save-button"
                className="px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
              >
                Save preferences
              </button>
            ) : (
              <button
                onClick={() => setCustomize(true)}
                data-testid="cookie-customize-button"
                className="px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.08)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
              >
                Customize
              </button>
            )}

            <button
              onClick={() => save({ toolbox: false, general: false })}
              data-testid="cookie-decline-button"
              className="px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.06)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            >
              Decline all
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;

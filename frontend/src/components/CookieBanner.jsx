import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie } from 'lucide-react';
import { getConsent, setConsent } from '../utils/consent';

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(getConsent() === null);
    const onChange = () => setVisible(getConsent() === null);
    window.addEventListener('consentchange', onChange);
    return () => window.removeEventListener('consentchange', onChange);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-2xl rounded-2xl p-5"
      style={{
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
      data-testid="cookie-banner"
    >
      <div className="flex items-start gap-3">
        <Cookie className="w-5 h-5 text-[#8ab4f8] shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-white text-sm leading-relaxed">
            We use strictly-necessary cookies and local browser storage only to remember your
            favorite tools and to temporarily keep files you process (auto-deleted after 24 hours).
            Nothing is sent to a server. Read our{' '}
            <Link to="/privacy" className="text-[#8ab4f8] underline" data-testid="cookie-privacy-link">Privacy Policy</Link>{' '}
            and{' '}
            <Link to="/terms" className="text-[#8ab4f8] underline" data-testid="cookie-terms-link">Terms</Link>.
          </p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setConsent('accepted')}
              data-testid="cookie-accept-button"
              className="px-5 py-2.5 rounded-full text-sm font-medium transition-all"
              style={{ background: 'rgba(150,180,255,0.3)', color: '#cfe1ff', border: '1px solid rgba(150,180,255,0.2)' }}
              onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.2)')}
              onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
            >
              Accept
            </button>
            <button
              onClick={() => setConsent('declined')}
              data-testid="cookie-decline-button"
              className="px-5 py-2.5 rounded-full text-sm font-medium text-white transition-all"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.08)' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
            >
              Decline
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;

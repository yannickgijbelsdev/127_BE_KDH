import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { CATEGORIES, TOOLS } from './registry';
import { getFavorites, toggleFavorite } from '../utils/favorites';
import { hasConsent, openCookieSettings } from '../utils/consent';

const LOGO = '/logo127.png';

const ToolCard = ({ t, fav, onStar }) => (
  <Link
    to={`/tools/${t.id}`}
    data-testid={`tool-card-${t.id}`}
    className="group relative rounded-2xl p-5 transition-all hover:-translate-y-1"
    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
  >
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); onStar(t.id); }}
      data-testid={`fav-toggle-${t.id}`}
      title={hasConsent() ? (fav ? 'Remove from favorites' : 'Add to favorites') : 'Accept cookies to save favorites'}
      className="absolute top-4 right-4 p-1 rounded-full transition-colors"
    >
      <Star className={`w-4 h-4 ${fav ? 'fill-[#f8c76a] text-[#f8c76a]' : 'text-white text-opacity-30 group-hover:text-opacity-60'}`} />
    </button>
    <div className="flex items-start justify-between gap-2 pr-6">
      <h3 className="text-white font-medium">{t.name}</h3>
      <ArrowUpRight className="w-4 h-4 text-white text-opacity-40 group-hover:text-[#8ab4f8] transition-colors shrink-0" />
    </div>
    <p className="text-sm text-white text-opacity-50 mt-2">{t.description}</p>
  </Link>
);

const ToolboxHome = () => {
  const [favs, setFavs] = useState([]);

  const refresh = useCallback(() => setFavs(getFavorites()), []);
  useEffect(() => {
    refresh();
    window.addEventListener('favchange', refresh);
    window.addEventListener('consentchange', refresh);
    return () => {
      window.removeEventListener('favchange', refresh);
      window.removeEventListener('consentchange', refresh);
    };
  }, [refresh]);

  const onStar = (id) => { toggleFavorite(id); refresh(); };
  const favTools = TOOLS.filter((t) => favs.includes(t.id));

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#0b0f19' }}>
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-30">
        <Link to="/"><img src={LOGO} alt="127 Logo" className="h-8 sm:h-12 w-auto brightness-110 cursor-pointer hover:brightness-125 transition-all" draggable="false" /></Link>
      </div>
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" data-testid="toolbox-title">Developer toolbox</h1>
        <p className="text-white text-opacity-60 mb-12 text-base">
          {TOOLS.length} fast, privacy-first utilities that run entirely in your browser. Nothing you type or upload ever leaves your device.
        </p>

        {favTools.length > 0 && (
          <div className="mb-12" data-testid="favorites-section">
            <h2 className="text-lg font-semibold text-[#f8c76a] mb-4 uppercase tracking-wide flex items-center gap-2">
              <Star className="w-4 h-4 fill-[#f8c76a]" /> Favorites
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {favTools.map((t) => <ToolCard key={t.id} t={t} fav onStar={onStar} />)}
            </div>
          </div>
        )}

        {CATEGORIES.map((cat) => {
          const items = TOOLS.filter((t) => t.category === cat);
          if (!items.length) return null;
          return (
            <div key={cat} className="mb-12">
              <h2 className="text-lg font-semibold text-[#8ab4f8] mb-4 uppercase tracking-wide">{cat}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((t) => <ToolCard key={t.id} t={t} fav={favs.includes(t.id)} onStar={onStar} />)}
              </div>
            </div>
          );
        })}

        <div className="pt-8 mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-white text-opacity-40" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <Link to="/privacy" className="hover:text-opacity-80" data-testid="toolbox-privacy-link">Privacy Policy</Link>
          <span className="opacity-30">·</span>
          <Link to="/terms" className="hover:text-opacity-80" data-testid="toolbox-terms-link">Terms</Link>
          <span className="opacity-30">·</span>
          <button onClick={openCookieSettings} className="hover:text-opacity-80" data-testid="toolbox-cookie-settings">Cookie Settings</button>
          <span className="opacity-30">·</span>
          <a href="https://koodh.com" target="_blank" rel="noopener noreferrer" className="hover:text-opacity-80 inline-flex items-center gap-1">
            A product of <img src="/koodh-logo.png" alt="Koodh" className="h-3.5 w-auto" style={{ filter: 'brightness(0) invert(1)' }} draggable="false" /> Koodh
          </a>
        </div>
      </div>
    </div>
  );
};

export default ToolboxHome;

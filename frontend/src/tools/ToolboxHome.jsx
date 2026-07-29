import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES, TOOLS } from './registry';

const LOGO = 'https://customer-assets.emergentagent.com/job_tool-metrics/artifacts/w5126i9x_127_2025_Official_Logo.png';

const ToolboxHome = () => (
  <div className="min-h-screen relative" style={{ backgroundColor: '#0b0f19' }}>
    <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-30">
      <Link to="/"><img src={LOGO} alt="127 Logo" className="h-8 sm:h-12 w-auto brightness-110 cursor-pointer hover:brightness-125 transition-all" draggable="false" /></Link>
    </div>
    <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
      <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" data-testid="toolbox-title">Developer toolbox</h1>
      <p className="text-white text-opacity-60 mb-12 text-base">
        {TOOLS.length} fast, privacy-first utilities that run entirely in your browser. Nothing you type ever leaves your device.
      </p>

      {CATEGORIES.map((cat) => (
        <div key={cat} className="mb-12">
          <h2 className="text-lg font-semibold text-[#8ab4f8] mb-4 uppercase tracking-wide">{cat}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOOLS.filter((t) => t.category === cat).map((t) => (
              <Link
                key={t.id}
                to={`/tools/${t.id}`}
                data-testid={`tool-card-${t.id}`}
                className="group rounded-2xl p-5 transition-all hover:-translate-y-1"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-white font-medium">{t.name}</h3>
                  <ArrowUpRight className="w-4 h-4 text-white text-opacity-40 group-hover:text-[#8ab4f8] transition-colors shrink-0" />
                </div>
                <p className="text-sm text-white text-opacity-50 mt-2">{t.description}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ToolboxHome;

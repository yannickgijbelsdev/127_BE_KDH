'use client';
import React, { useState } from 'react';
import SiteHeader from '../site/SiteHeader';
import SiteFooter from '../site/SiteFooter';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import { useLang } from '../lib/i18n';

/** Header and footer around the pages of 127 Learn. */
const LearnShell = ({ children }) => {
  const lang = useLang();
  const [suggest, setSuggest] = useState(false);
  return (
    <div className="k-site" lang={lang}>
      <SiteHeader onSuggest={() => setSuggest(true)} />
      <main>{children}</main>
      <SiteFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export default LearnShell;

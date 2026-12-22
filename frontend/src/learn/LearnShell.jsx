'use client';
import React, { useState } from 'react';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import { useLang } from '../lib/i18n';
import LearnFooter from './LearnFooter';
import LearnHeader from './LearnHeader';

/** 127 Learn around its pages: its own header and footer. */
const LearnShell = ({ children }) => {
  const lang = useLang();
  const [suggest, setSuggest] = useState(false);
  return (
    <div className="k-site k-learn" lang={lang}>
      <LearnHeader />
      <main>{children}</main>
      <LearnFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal lesson isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export default LearnShell;

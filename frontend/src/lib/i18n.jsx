'use client';
import { createContext, useCallback, useContext } from 'react';

const LangContext = createContext('nl');

export const useLang = () => useContext(LangContext);

/** const t = useT(); t('Copy', 'Kopieer') gives the text in the language of the page. */
export const useT = () => {
  const lang = useLang();
  return useCallback((en, nl) => (lang === 'nl' ? nl : en), [lang]);
};

export const LangProvider = ({ lang, children }) => <LangContext.Provider value={lang}>{children}</LangContext.Provider>;

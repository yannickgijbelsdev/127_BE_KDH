import { LangProvider } from '@/lib/i18n';

/** The English pages. Same as the Dutch ones, in English. */
export default function EnglishLayout({ children }) {
  return <LangProvider lang="en">{children}</LangProvider>;
}

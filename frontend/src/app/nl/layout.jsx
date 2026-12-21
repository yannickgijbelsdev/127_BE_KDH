import { LangProvider } from '@/lib/i18n';
import ToolsHome from '@/site/ToolsHome';

/** The Dutch pages. Same layout as the English ones, in Dutch. */
export default function DutchLayout({ children }) {
  return <LangProvider lang="nl"><ToolsHome>{children}</ToolsHome></LangProvider>;
}

import AccountPage from '@/account/AccountPage';
import { pageMetadata } from '@/lib/seo';

export const metadata = { ...pageMetadata('/account', 'en'), robots: { index: false } };

export default function Page() {
  return <AccountPage />;
}

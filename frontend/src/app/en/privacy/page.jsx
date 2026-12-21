import { Privacy } from '@/legal/English';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/privacy', 'en');

export default function Page() {
  return <Privacy />;
}

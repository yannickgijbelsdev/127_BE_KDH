import { Privacy } from '@/legal/Dutch';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/privacy', 'nl');

export default function Page() {
  return <Privacy />;
}

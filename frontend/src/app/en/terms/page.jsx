import { Terms } from '@/legal/English';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/terms', 'en');

export default function Page() {
  return <Terms />;
}

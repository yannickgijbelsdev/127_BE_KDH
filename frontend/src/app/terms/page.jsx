import { Terms } from '@/legal/Dutch';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/terms', 'nl');

export default function Page() {
  return <Terms />;
}

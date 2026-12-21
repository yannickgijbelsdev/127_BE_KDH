import { Terms } from '@/legal/LegalPages';
import { SEO, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/terms', SEO['/terms']);

export default function Page() {
  return <Terms />;
}

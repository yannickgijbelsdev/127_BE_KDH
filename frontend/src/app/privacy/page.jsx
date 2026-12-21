import { PrivacyPolicy } from '@/legal/LegalPages';
import { SEO, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/privacy', SEO['/privacy']);

export default function Page() {
  return <PrivacyPolicy />;
}

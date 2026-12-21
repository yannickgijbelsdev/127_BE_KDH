import JsonLd from '@/components/JsonLd';
import { SEO, languagesOf, pageMetadata, websiteLd } from '@/lib/seo';

export const metadata = pageMetadata('/nl', SEO['/nl'], { lang: 'nl', languages: languagesOf('/') });

export default function DutchHome() {
  return <JsonLd data={websiteLd('nl')} />;
}

import JsonLd from '@/components/JsonLd';
import { SEO, languagesOf, pageMetadata, toolListLd } from '@/lib/seo';

export const metadata = pageMetadata('/nl/tools', SEO['/nl/tools'], { lang: 'nl', languages: languagesOf('/tools') });

export default function DutchAllTools() {
  return <JsonLd data={toolListLd('nl')} />;
}

import JsonLd from '@/components/JsonLd';
import { SEO, languagesOf, pageMetadata, toolListLd } from '@/lib/seo';

export const metadata = pageMetadata('/tools', SEO['/tools'], { languages: languagesOf('/tools') });

export default function AllTools() {
  return <JsonLd data={toolListLd()} />;
}

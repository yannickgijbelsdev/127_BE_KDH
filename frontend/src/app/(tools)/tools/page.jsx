import JsonLd from '@/components/JsonLd';
import { SEO, pageMetadata, toolListLd } from '@/lib/seo';

export const metadata = pageMetadata('/tools', SEO['/tools']);

export default function AllTools() {
  return <JsonLd data={toolListLd} />;
}

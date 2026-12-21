import JsonLd from '@/components/JsonLd';
import { pageMetadata, toolListLd } from '@/lib/seo';

export const metadata = pageMetadata('/tools', 'nl');

export default function AllTools() {
  return <JsonLd data={toolListLd('nl')} />;
}

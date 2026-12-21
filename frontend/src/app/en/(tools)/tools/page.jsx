import JsonLd from '@/components/JsonLd';
import { pageMetadata, toolListLd } from '@/lib/seo';

export const metadata = pageMetadata('/tools', 'en');

export default function EnglishAllTools() {
  return <JsonLd data={toolListLd('en')} />;
}

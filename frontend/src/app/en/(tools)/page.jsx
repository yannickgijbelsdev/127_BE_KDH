import JsonLd from '@/components/JsonLd';
import { pageMetadata, websiteLd } from '@/lib/seo';

export const metadata = pageMetadata('/', 'en');

export default function EnglishHome() {
  return <JsonLd data={websiteLd('en')} />;
}

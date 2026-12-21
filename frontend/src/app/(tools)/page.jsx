import JsonLd from '@/components/JsonLd';
import { websiteLd } from '@/lib/seo';

// Title and description come from the root layout. The content is in the shared layout.
export default function Home() {
  return <JsonLd data={websiteLd('nl')} />;
}

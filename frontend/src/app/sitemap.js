import { ORIGIN, toolPath } from '@/lib/seo';
import { TOOLS } from '@/tools/registry';

export const dynamic = 'force-static';

export default function sitemap() {
  return ['/', '/tools/', ...TOOLS.map(toolPath), '/privacy/', '/terms/'].map((path) => ({ url: ORIGIN + path }));
}

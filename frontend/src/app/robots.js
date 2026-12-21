import { ORIGIN } from '@/lib/seo';

export const dynamic = 'force-static';

export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${ORIGIN}/sitemap.xml` };
}

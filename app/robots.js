import { church } from '@/content/church';

// Made once at build time: the website is plain files (output: 'export').
export const dynamic = 'force-static';

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${church.siteUrl}/sitemap.xml`,
    host: church.siteUrl,
  };
}

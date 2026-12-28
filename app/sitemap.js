import { church } from '@/content/church';

// Made once at build time: the website is plain files (output: 'export').
export const dynamic = 'force-static';

export default function sitemap() {
  const u = church.siteUrl;
  return [
    { url: `${u}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${u}/about/`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${u}/services/`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${u}/sermons/`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${u}/give/`, changeFrequency: 'monthly', priority: 0.8 },
  ];
}

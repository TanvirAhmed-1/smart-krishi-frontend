import type { MetadataRoute } from 'next';
import { fetchAllPageSeo, fetchCategoriesServer, SITE_URL } from '@/lib/seo';

const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');

const FALLBACK_STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1.0 },
  { path: '/crops', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/market-profit', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/varieties', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/diseases', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/recommendations', changeFrequency: 'weekly', priority: 0.85 },
  { path: '/weather', changeFrequency: 'hourly', priority: 0.8 },
  { path: '/ai-assistant', changeFrequency: 'weekly', priority: 0.75 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/faq', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.65 },
  { path: '/privacy-policy', changeFrequency: 'yearly', priority: 0.4 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [pageSeoList, categories] = await Promise.all([
    fetchAllPageSeo(),
    fetchCategoriesServer(),
  ]);

  const noIndexPaths = new Set(
    pageSeoList.filter((p) => p?.noIndex).map((p) => (p.routePath === '/' ? '' : p.routePath)),
  );

  const staticEntries: MetadataRoute.Sitemap = FALLBACK_STATIC_ROUTES.filter(
    (route) => !noIndexPaths.has(route.path),
  ).map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories
    .filter((c) => c?.slug && !c?.seo?.noIndex)
    .map((c) => ({
      url: `${SITE_URL}/crops?category=${encodeURIComponent(c.slug)}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }));

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/crops`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [...staticEntries, ...categoryEntries];
    const json = await res.json();
    const crops: any[] = Array.isArray(json?.data) ? json.data : [];
    const cropEntries: MetadataRoute.Sitemap = crops
      .filter((c) => typeof c?.slug === 'string' && c.slug.length > 0 && !c?.seo?.noIndex)
      .map((c) => ({
        url: `${SITE_URL}/crops/${encodeURIComponent(c.slug)}`,
        lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));
    return [...staticEntries, ...categoryEntries, ...cropEntries];
  } catch {
    return [...staticEntries, ...categoryEntries];
  }
}

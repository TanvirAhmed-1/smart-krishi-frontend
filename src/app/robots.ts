import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://smartkrishi.bd').replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/crops',
          '/crops/',
          '/varieties',
          '/diseases',
          '/weather',
          '/recommendations',
          '/market-profit',
          '/about',
          '/contact',
          '/faq',
          '/privacy-policy',
          '/terms',
        ],
        disallow: ['/admin', '/dashboard', '/farms', '/login', '/register', '/profile', '/data-sources', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

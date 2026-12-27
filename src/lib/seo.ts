import type { Metadata } from 'next';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://smartkrishi.bd').replace(/\/$/, '');
const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');

export interface ServerSeoConfig {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  canonicalUrl?: string;
  schemaType?: string;
  noIndex?: boolean;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

async function fetchJson(path: string, revalidateSeconds = 300) {
  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchPageSeo(routePath: string): Promise<ServerSeoConfig | null> {
  const json = await fetchJson(`/api/v1/seo/page?path=${encodeURIComponent(routePath)}`, 300);
  return json?.data || null;
}

export async function fetchAllPageSeo(): Promise<any[]> {
  const json = await fetchJson('/api/v1/seo/pages', 300);
  return Array.isArray(json?.data) ? json.data : [];
}

export async function fetchCategoriesServer(): Promise<any[]> {
  const json = await fetchJson('/api/v1/crops/categories', 300);
  return Array.isArray(json?.data) ? json.data : [];
}

export async function fetchCropServer(slug: string): Promise<any | null> {
  const json = await fetchJson(`/api/v1/crops/${encodeURIComponent(slug)}`, 300);
  return json?.data || null;
}

export function buildMetadataFromSeo(
  seo: ServerSeoConfig | null | undefined,
  fallback: {
    title: string;
    description: string;
    canonical: string;
    keywords?: string[];
    imageUrl?: string;
    ogType?: 'website' | 'article';
  },
): Metadata {
  const title = seo?.metaTitle?.trim() || fallback.title;
  const description = seo?.metaDescription?.trim() || fallback.description;
  const canonical = seo?.canonicalUrl?.trim() || fallback.canonical;
  const ogTitle = seo?.ogTitle?.trim() || title;
  const ogDescription = seo?.ogDescription?.trim() || description;
  const imageUrl = seo?.ogImageUrl?.trim() || fallback.imageUrl;
  const keywords = seo?.keywords?.length ? seo.keywords : fallback.keywords;

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    ...(seo?.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: fallback.ogType || 'website',
      url: canonical,
      images: imageUrl ? [{ url: imageUrl, alt: ogTitle }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

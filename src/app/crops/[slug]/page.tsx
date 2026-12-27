import type { Metadata } from 'next';
import CropDetailClient from './_components/CropDetailClient';
import {
  buildMetadataFromSeo,
  fetchCropServer,
  safeJsonLd,
  SITE_URL,
} from '@/lib/seo';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const crop = await fetchCropServer(slug);

  if (!crop) {
    return {
      title: `ফসল চাষাবাদ গাইড (${slug})`,
      description:
        'চাষাবাদ গাইড, সার ক্যালকুলেটর, ৩ বছরের বাজারদর, সম্ভাব্য দাম, লাভের হিসাব এবং বছরব্যাপী ফসল পর্যায়ক্রম।',
      alternates: { canonical: `/crops/${encodeURIComponent(slug)}` },
    };
  }

  return buildMetadataFromSeo(crop.seo, {
    title: `${crop.nameBn} (${crop.nameEn}) — চাষাবাদ গাইড, বাজারদর ও লাভের হিসাব`,
    description:
      crop.descriptionBn ||
      `${crop.nameBn} চাষের সম্পূর্ণ নিয়ম, BARC সার হিসাব, রোগবালাই দমন (IPM), ৩ বছরের বাজারদর, সম্ভাব্য দাম ও লাভ ক্যালকুলেটর।`,
    canonical: `/crops/${encodeURIComponent(slug)}`,
    keywords: [crop.nameBn, crop.nameEn, `${crop.nameBn} চাষাবাদ`, `${crop.nameBn} বাজারদর`],
    imageUrl: crop.imageUrl,
    ogType: 'article',
  });
}

export default async function CropDetailPage({ params }: Props) {
  const { slug } = await params;
  const crop = await fetchCropServer(slug);
  const pageUrl = `${SITE_URL}/crops/${encodeURIComponent(slug)}`;

  const jsonLd = crop
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: crop.seo?.metaTitle || `${crop.nameBn} (${crop.nameEn}) — চাষাবাদ গাইড`,
            description: crop.seo?.metaDescription || crop.descriptionBn,
            image: crop.imageUrl ? [crop.imageUrl] : undefined,
            inLanguage: 'bn-BD',
            mainEntityOfPage: pageUrl,
            author: { '@type': 'Organization', name: 'Smart Krishi AI' },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'হোম', item: SITE_URL },
              { '@type': 'ListItem', position: 2, name: 'সকল ফসল', item: `${SITE_URL}/crops` },
              ...(crop.categorySlug
                ? [
                    {
                      '@type': 'ListItem',
                      position: 3,
                      name: crop.categoryBn || crop.category,
                      item: `${SITE_URL}/crops?category=${encodeURIComponent(crop.categorySlug)}`,
                    },
                  ]
                : []),
              {
                '@type': 'ListItem',
                position: crop.categorySlug ? 4 : 3,
                name: crop.nameBn,
                item: pageUrl,
              },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      )}
      <CropDetailClient />
    </>
  );
}

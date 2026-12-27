import type { Metadata } from 'next';
import CropsClient from './_components/CropsClient';
import {
  buildMetadataFromSeo,
  fetchCategoriesServer,
  fetchPageSeo,
  safeJsonLd,
  SITE_URL,
} from '@/lib/seo';

type Props = {
  searchParams: Promise<{ category?: string; season?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const cleanCat = category?.trim().toLowerCase();

  if (cleanCat) {
    const categories = await fetchCategoriesServer();
    const cat = categories.find((c) => c.slug === cleanCat);
    if (cat) {
      return buildMetadataFromSeo(cat.seo, {
        title: `${cat.nameBn} (${cat.nameEn}) — ফসলের তালিকা, চাষাবাদ গাইড ও বাজারদর`,
        description:
          cat.descriptionBn ||
          `বাংলাদেশের ${cat.nameBn} (${cat.nameEn}) শ্রেণির সকল ফসলের চাষাবাদ পদ্ধতি, সার হিসাব, রোগবালাই ও ৩ বছরের বাজারদর।`,
        canonical: `/crops?category=${encodeURIComponent(cat.slug)}`,
        keywords: [cat.nameBn, cat.nameEn, `${cat.nameBn} চাষাবাদ`, 'স্মার্ট কৃষি AI'],
        imageUrl: cat.imageUrl,
      });
    }
  }

  const pageSeo = await fetchPageSeo('/crops');
  return buildMetadataFromSeo(pageSeo, {
    title: 'সকল ফসলের চাষাবাদ গাইড ও বাজারদর (৫১+ ফসল)',
    description:
      'বাংলাদেশের ৫১+ ফসলের মৌসুমভিত্তিক চাষাবাদ পদ্ধতি, BARC সার হিসাব, সেচ ও রোগবালাই দমন (IPM) এবং সম্ভাব্য ফলন ও বাজারদর গাইড।',
    canonical: '/crops',
    keywords: ['ফসল গাইড', 'রবি ফসল', 'খরিফ ফসল', 'সারের হিসাব'],
  });
}

export default async function CropsPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const cleanCat = category?.trim().toLowerCase();
  const categories = cleanCat ? await fetchCategoriesServer() : [];
  const activeCat = cleanCat ? categories.find((c) => c.slug === cleanCat) : null;

  const pageUrl = activeCat
    ? `${SITE_URL}/crops?category=${encodeURIComponent(activeCat.slug)}`
    : `${SITE_URL}/crops`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: activeCat
          ? `${activeCat.nameBn} (${activeCat.nameEn}) — ফসল ডিরেক্টরি`
          : 'বাংলাদেশের সকল ফসল ও চাষাবাদ গাইড',
        url: pageUrl,
        inLanguage: 'bn-BD',
        description: activeCat?.seo?.metaDescription || activeCat?.descriptionBn || undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'হোম', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'সকল ফসল', item: `${SITE_URL}/crops` },
          ...(activeCat
            ? [{ '@type': 'ListItem', position: 3, name: activeCat.nameBn, item: pageUrl }]
            : []),
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <CropsClient />
    </>
  );
}

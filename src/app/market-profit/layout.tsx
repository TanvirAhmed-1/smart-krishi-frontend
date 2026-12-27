import type { Metadata } from 'next';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/market-profit');
  return buildMetadataFromSeo(seo, {
    title: '৩ বছরের বাজারদর, সম্ভাব্য দাম ও ফসলের লাভ-ক্ষতি ক্যালকুলেটর',
    description:
      'বিগত ৩ বছরের যাচাইকৃত বাজারদর বিশ্লেষণ, আসন্ন মৌসুমের সম্ভাব্য দাম পূর্বাভাস এবং বিঘা/শতক অনুযায়ী চাষ খরচ ও নিট লাভের হিসাব।',
    canonical: '/market-profit',
  });
}

export default function MarketProfitLayout({ children }: { children: React.ReactNode }) {
  return children;
}

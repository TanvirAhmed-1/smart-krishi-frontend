import type { Metadata } from 'next';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/recommendations');
  return buildMetadataFromSeo(seo, {
    title: 'এলাকা ও মাটি অনুযায়ী স্মার্ট ফসল সুপারিশ (BARC AEZ)',
    description:
      'আপনার উপজেলার কৃষি পরিবেশ অঞ্চল (AEZ), জমির ধরন, মাটির pH ও মৌসুম অনুযায়ী সবচেয়ে লাভজনক ও উপযোগী ফসলের সুপারিশ।',
    canonical: '/recommendations',
  });
}

export default function RecommendationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from 'next';
import HomeClient from './_components/HomeClient';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/');
  return buildMetadataFromSeo(seo, {
    title: 'স্মার্ট কৃষি AI | Smart Krishi AI — Bangladesh Precision Farming',
    description:
      '১০০% যাচাইকৃত কৃষি ডাটা: Open-Meteo লাইভ আবহাওয়া, ISRIC SoilGrids মাটি বিশ্লেষণ, FAOSTAT ফলন, ৩ বছরের বাজারদর ও লাভ ক্যালকুলেটর এবং বাংলা AI সহায়ক।',
    canonical: '/',
  });
}

export default function HomePage() {
  return <HomeClient />;
}

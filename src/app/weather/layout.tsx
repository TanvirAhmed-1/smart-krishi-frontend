import type { Metadata } from 'next';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/weather');
  return buildMetadataFromSeo(seo, {
    title: 'উপজেলা ভিত্তিক লাইভ কৃষি আবহাওয়া, সেচ ও স্প্রে সতর্কতা',
    description:
      'বাংলাদেশের ৪৯৫টি উপজেলার ১০ দিনের লাইভ আবহাওয়া পূর্বাভাস, মাটির আর্দ্রতা এবং আজ জমিতে সেচ, সার বা কীটনাশক স্প্রে করার উপযুক্ত সময়।',
    canonical: '/weather',
  });
}

export default function WeatherLayout({ children }: { children: React.ReactNode }) {
  return children;
}

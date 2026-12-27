import type { Metadata } from 'next';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/varieties');
  return buildMetadataFromSeo(seo, {
    title: 'ফসলের উন্নত জাত তুলনা ও রোগ প্রতিরোধ বিশ্লেষণ (BARI / BRRI / BINA)',
    description:
      'কোন জাতের ফলন বেশি, জীবনকাল কম এবং রোগ প্রতিরোধ ক্ষমতা সর্বোচ্চ — BARI, BRRI, BINA ও BJRI উদ্ভাবিত ৮০+ জাতের পাশাপাশি তুলনা।',
    canonical: '/varieties',
  });
}

export default function VarietiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}

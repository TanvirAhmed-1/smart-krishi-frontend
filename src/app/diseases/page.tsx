import type { Metadata } from 'next';
import DiseasesClient from './_components/DiseasesClient';

export const metadata: Metadata = {
  title: 'ফসলের রোগবালাই, লক্ষণ ও নিরাপদ দমন (IPM)',
  description:
    'বাংলাদেশের ৫১টি ফসলের প্রধান রোগ ও পোকামাকড়ের ছবিসহ লক্ষণ, নিরাপদ IPM প্রতিকার এবং AI ভিশন রোগ পরীক্ষা।',
  alternates: { canonical: '/diseases' },
  openGraph: {
    title: 'ফসলের রোগবালাই ও নিরাপদ দমন (IPM) | স্মার্ট কৃষি AI',
    description:
      'আক্রান্ত পাতার ছবি তুলে AI দিয়ে প্রাথমিক রোগ পরীক্ষা করুন এবং বাংলায় অনুমোদিত IPM প্রতিকার জানুন।',
    url: '/diseases',
    type: 'website',
  },
};

export default function DiseasesPage() {
  return <DiseasesClient />;
}

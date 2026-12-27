import type { Metadata } from 'next';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/ai-assistant');
  return buildMetadataFromSeo(seo, {
    title: 'বাংলা ভয়েস ও এআই কৃষি সহায়ক (Google Gemini)',
    description:
      'বাংলায় কথা বলে বা লিখে আপনার এলাকার ফসল, সার, রোগবালাই, আবহাওয়া ও বাজারদর সম্পর্কে তাৎক্ষণিক তথ্যভিত্তিক কৃষি পরামর্শ নিন।',
    canonical: '/ai-assistant',
  });
}

export default function AiAssistantLayout({ children }: { children: React.ReactNode }) {
  return children;
}

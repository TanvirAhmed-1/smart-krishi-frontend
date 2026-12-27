import type { Metadata } from 'next';
import { AIChatWidget } from '@/components/AIChatWidget';
import { Footer } from '@/components/Footer';
import { LocationProfileSync } from '@/components/LocationProfileSync';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Navbar } from '@/components/Navbar';
import { ReduxProvider } from '@/redux/ReduxProvider';
import './globals.css';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://smartkrishi.bd').replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'স্মার্ট কৃষি AI | Smart Krishi AI — Bangladesh Precision Farming',
    template: '%s | স্মার্ট কৃষি AI',
  },
  description:
    '১০০% যাচাইকৃত কৃষি ডাটা: Open-Meteo লাইভ আবহাওয়া, ISRIC SoilGrids মাটি বিশ্লেষণ, FAOSTAT ফলন, BARC AEZ, ৩ বছরের বাজারদর ও লাভ ক্যালকুলেটর এবং BRRI/BARI ফসল সুপারিশ।',
  authors: [{ name: 'Tanvir Ahmed', url: 'https://tanvirahmed1.netlify.app/' }],
  creator: 'Tanvir Ahmed',
  publisher: 'Smart Krishi AI',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    siteName: 'স্মার্ট কৃষি AI (Smart Krishi AI)',
    title: 'স্মার্ট কৃষি AI — বাংলাদেশের আধুনিক কৃষি ও লাভের হিসাব প্ল্যাটফর্ম',
    description:
      'লাইভ আবহাওয়া, মাটি বিশ্লেষণ, ৫১টি ফসলের চাষাবাদ গাইড, ৩ বছরের বাজারদর ও লাভের হিসাব এবং বাংলা AI কৃষি সহায়তা।',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'স্মার্ট কৃষি AI | Smart Krishi AI',
    description:
      'বাংলাদেশের কৃষকদের জন্য যাচাইকৃত ফসল গাইড, লাইভ আবহাওয়া, বাজারদর পূর্বাভাস ও লাভ ক্যালকুলেটর।',
  },
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Smart Krishi AI (স্মার্ট কৃষি AI)',
      url: SITE_URL,
      email: 'tanvirahmed1078@gmail.com',
      founder: {
        '@type': 'Person',
        name: 'Tanvir Ahmed',
        url: 'https://tanvirahmed1.netlify.app/',
      },
    },
    {
      '@type': 'WebSite',
      name: 'স্মার্ট কৃষি AI',
      url: SITE_URL,
      inLanguage: 'bn-BD',
      description:
        'বাংলাদেশের কৃষকদের জন্য ১০০% ডাটা-স্বচ্ছ কৃষি গাইড, লাইভ আবহাওয়া, বাজারদর পূর্বাভাস ও লাভ ক্যালকুলেটর।',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <ReduxProvider>
          <LocationProfileSync />
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 py-4 sm:px-5 sm:py-6">{children}</main>
          <Footer />
          <AIChatWidget />
          <MobileBottomNav />
        </ReduxProvider>
      </body>
    </html>
  );
}

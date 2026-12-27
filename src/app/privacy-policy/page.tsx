import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { buildMetadataFromSeo, fetchPageSeo } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await fetchPageSeo('/privacy-policy');
  return buildMetadataFromSeo(seo, {
    title: 'গোপনীয়তা নীতি (Privacy Policy)',
    description:
      'স্মার্ট কৃষি AI কীভাবে ব্যবহারকারীর অবস্থান, অ্যাকাউন্ট, খামারের তথ্য এবং আপলোডকৃত ফসলের ছবি নিরাপদে সংরক্ষণ ও ব্যবহার করে।',
    canonical: '/privacy-policy',
    keywords: ['গোপনীয়তা নীতি', 'Smart Krishi Privacy Policy', 'ডেটা নিরাপত্তা'],
  });
}

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6 pb-10">
      <header className="space-y-2 border-b border-[var(--border)] pb-5">
        <span className="krishi-badge-soft">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          গোপনীয়তা নীতি
        </span>
        <h1 className="text-3xl font-black text-[var(--ink)] sm:text-4xl">
          গোপনীয়তা নীতি (Privacy Policy)
        </h1>
        <p className="text-xs text-[var(--ink-muted)]">সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬</p>
      </header>

      <div className="krishi-card p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-[var(--ink-muted)]">
        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">১. আমরা কী তথ্য সংগ্রহ করি</h2>
          <p>
            সেবা দেওয়ার জন্য প্রয়োজনীয় ন্যূনতম তথ্য আমরা সংগ্রহ করি:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>অ্যাকাউন্ট তথ্য: নাম, ইমেইল বা ফোন নম্বর (নিবন্ধন করলে)।</li>
            <li>অবস্থান তথ্য: নির্বাচিত বিভাগ, জেলা ও উপজেলা (লাইভ আবহাওয়া ও মাটির তথ্য দেখানোর জন্য)।</li>
            <li>খামার ও বিক্রয়মূল্য রিপোর্ট: ব্যবহারকারীর নিজে থেকে জমা দেওয়া খামারের হিসাব ও ফসলের দাম।</li>
            <li>রোগ বিশ্লেষণের ছবি: কেবল ফসলের পাতার রোগ যাচাইয়ের জন্য আপলোড করা ছবি।</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">২. তথ্য কীভাবে ব্যবহৃত হয়</h2>
          <p>
            আপনার তথ্য শুধুমাত্র আপনার এলাকার আবহাওয়া, ফসল সুপারিশ, সার ও লাভের হিসাব, রোগের প্রাথমিক বিশ্লেষণ এবং প্ল্যাটফর্মের মান উন্নয়নে ব্যবহৃত হয়। আমরা কোনো ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি করি না।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">৩. তৃতীয় পক্ষের সেবা</h2>
          <p>
            স্মার্ট কৃষি AI আবহাওয়া, মাটি ও AI বিশ্লেষণের জন্য Open-Meteo, ISRIC SoilGrids, Cloudinary (ছবি সংরক্ষণ), MongoDB Atlas এবং Google Gemini API ব্যবহার করে। প্রতিটি সেবা তাদের নিজস্ব নিরাপত্তা ও গোপনীয়তা নীতি অনুসরণ করে।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">৪. আপনার অধিকার ও যোগাযোগ</h2>
          <p>
            আপনার ব্যক্তিগত তথ্য দেখা, সংশোধন বা মুছে ফেলার অনুরোধ করতে{' '}
            <a href="mailto:tanvirahmed1078@gmail.com" className="font-bold text-[var(--brand)] underline">
              tanvirahmed1078@gmail.com
            </a>{' '}
            অথবা ফোনে{' '}
            <a href="tel:01786924911" className="font-bold text-[var(--brand)] underline">
              01786924911
            </a>{' '}
            (Mirpur 1, Dhaka, Bangladesh) নম্বরে যোগাযোগ করুন অথবা আমাদের{' '}
            <Link href="/contact" className="font-bold text-[var(--brand)] underline">
              যোগাযোগ পেজ
            </Link>{' '}
            দেখুন।
          </p>
        </section>
      </div>
    </article>
  );
}

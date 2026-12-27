import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'ব্যবহারের শর্তাবলি (Terms of Service)',
  description:
    'স্মার্ট কৃষি AI প্ল্যাটফর্ম ব্যবহারের শর্তাবলি, কৃষি পরামর্শ ও বাজারদর পূর্বাভাসের সীমাবদ্ধতা এবং তথ্যসূত্রের দায়বদ্ধতা নীতি।',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6 pb-10">
      <header className="space-y-2 border-b border-[var(--border)] pb-5">
        <span className="krishi-badge-soft">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          ব্যবহারের শর্তাবলি
        </span>
        <h1 className="text-3xl font-black text-[var(--ink)] sm:text-4xl">
          ব্যবহারের শর্তাবলি (Terms of Service)
        </h1>
        <p className="text-xs text-[var(--ink-muted)]">সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬</p>
      </header>

      <div className="krishi-card p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-[var(--ink-muted)]">
        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">১. তথ্যের উদ্দেশ্য ও সীমাবদ্ধতা</h2>
          <p>
            স্মার্ট কৃষি AI প্রদত্ত ফসল সুপারিশ, আবহাওয়া পূর্বাভাস, মাটির বিশ্লেষণ এবং লাভ-ক্ষতি হিসাব তথ্যমূলক ও সিদ্ধান্ত সহায়ক। এগুলোকে কোনো আর্থিক গ্যারান্টি বা সরকারি ল্যাব পরীক্ষার চূড়ান্ত বিকল্প হিসেবে গণ্য করা যাবে না।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">২. বাজারদর ও লাভের হিসাব</h2>
          <p>
            ৩ বছরের বাজারদর ও সম্ভাব্য দামের পরিসীমা ঐতিহাসিক পরিসংখ্যান (FAOSTAT / DAM / যাচাইকৃত কৃষক রিপোর্ট) থেকে তৈরি। স্থানীয় হাটবাজার, মৌসুম ও ফসলের মানভেদে আসল বিক্রয়মূল্য ভিন্ন হতে পারে।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">৩. রোগ নির্ণয় ও বালাইনাশক ব্যবহার</h2>
          <p>
            AI ভিশন রোগ স্ক্যান কেবল প্রাথমিক ধারণা দেয়। যেকোনো রাসায়নিক বালাইনাশক বা অতিরিক্ত সার ব্যবহারের আগে নিকটস্থ উপ-সহকারী কৃষি কর্মকর্তা (SAAO) অথবা সরকারি কৃষি কল সেন্টার (১৬১২৩)-এ পরামর্শ নেওয়া আবশ্যক।
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--ink)]">৪. গ্রহণযোগ্য ব্যবহার</h2>
          <p>
            প্ল্যাটফর্মে ভুল বিক্রয়মূল্য, বিভ্রান্তিকর রিভিউ বা ক্ষতিকর ফাইল আপলোড করা সম্পূর্ণ নিষিদ্ধ। বিস্তারিত জানতে{' '}
            <Link href="/privacy-policy" className="font-bold text-[var(--brand)] underline">
              গোপনীয়তা নীতি
            </Link>{' '}
            ও{' '}
            <Link href="/about" className="font-bold text-[var(--brand)] underline">
              আমাদের সম্পর্কে
            </Link>{' '}
            দেখুন।
          </p>
        </section>
      </div>
    </article>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronDown, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'সাধারণ জিজ্ঞাসা (FAQ)',
  description:
    'স্মার্ট কৃষি AI ব্যবহারের নিয়ম, ৩ বছরের বাজারদর কীভাবে আসে, আবহাওয়া ও মাটির তথ্যের উৎস, ভয়েস AI এবং লাভ-ক্ষতি ক্যালকুলেটর সম্পর্কিত সাধারণ প্রশ্ন ও উত্তর।',
  alternates: { canonical: '/faq' },
  openGraph: {
    title: 'সাধারণ জিজ্ঞাসা (FAQ) | স্মার্ট কৃষি AI',
    description: 'কৃষক ও ব্যবহারকারীদের সবচেয়ে বেশি জিজ্ঞাসিত প্রশ্ন ও সহজ বাংলা উত্তর।',
    url: '/faq',
    type: 'website',
  },
};

const FAQ_ITEMS = [
  {
    q: 'স্মার্ট কৃষি AI ব্যবহার করতে কি কোনো টাকা লাগে?',
    a: 'না, স্মার্ট কৃষি AI সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়। ফসল গাইড, সার ক্যালকুলেটর, আবহাওয়া, বাজারদর, লাভ-ক্ষতি হিসাব এবং বাংলা AI সহায়ক সবই ফ্রি।',
  },
  {
    q: 'ফসলের ৩ বছরের বাজারদর ও সম্ভাব্য দাম কোথা থেকে আসে?',
    a: 'ধান, আলু, পেঁয়াজ, টমেটো, গম, ভুট্টা ও ডালসহ প্রধান ফসলগুলোর গত ৩ বছরের দাম জাতিসংঘের FAOSTAT Producer Prices (Area Code 16: বাংলাদেশ) থেকে নেওয়া হয়। পাশাপাশি অ্যাডমিন DAM/BBS-এর জেলা-ভিত্তিক ডেটা এবং কৃষকদের যাচাইকৃত বিক্রয়মূল্য যুক্ত করতে পারেন। সম্ভাব্য দাম একটি পরিসংখ্যানভিত্তিক রেঞ্জ — কোনো গ্যারান্টিযুক্ত মূল্য নয়।',
  },
  {
    q: 'যারা পড়তে পারেন না, তারা কীভাবে এই প্ল্যাটফর্ম ব্যবহার করবেন?',
    a: 'প্রতিটি ফসলের বৃদ্ধি ধাপ ও রোগের কার্ডে ছবিসহ সহজ বাংলা নির্দেশনা এবং ভয়েস ("শুনুন") বাটন রয়েছে। এছাড়া বাংলা ভয়েস AI অ্যাসিস্ট্যান্টে মুখে প্রশ্ন করেও উত্তর শোনা যায়।',
  },
  {
    q: 'আবহাওয়া ও "আজ জমিতে কী করবেন" পরামর্শ কি লাইভ?',
    a: 'হ্যাঁ, Open-Meteo API থেকে আপনার নির্বাচিত উপজেলার লাইভ আবহাওয়া ও ১০ দিনের পূর্বাভাস এনে স্বয়ংক্রিয়ভাবে স্প্রে, সেচ এবং ফসল কাটা/শুকানোর পরামর্শ দেখানো হয়।',
  },
  {
    q: 'মাটির pH ও আর্দ্রতার তথ্য কি আসল ল্যাব টেস্টের বিকল্প?',
    a: 'না। ISRIC SoilGrids v2.0 ২৫০ মিটার স্যাটেলাইট ও মডেল-ভিত্তিক পূর্বাভাস দেয়। জমিতে চূড়ান্ত সার মাত্রা নির্ধারণের জন্য নিকটস্থ SRDI ল্যাবে মাটি পরীক্ষা করা সবচেয়ে ভালো।',
  },
  {
    q: 'ছবি তুলে রোগ নির্ণয়ের ফলাফল কি ১০০% নিশ্চিত?',
    a: 'এআই ভিশন বিশ্লেষণ একটি প্রাথমিক ধারণা মাত্র। গুরুতর বা অস্পষ্ট ক্ষেত্রে মনগড়া বালাইনাশক ব্যবহার না করে নিকটস্থ উপজেলা কৃষি কর্মকর্তা (SAAO) অথবা ১৬১২৩ নম্বরে যোগাযোগ করুন।',
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <header className="space-y-2">
        <span className="krishi-badge-soft">
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          সাধারণ জিজ্ঞাসা
        </span>
        <h1 className="text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
          প্রায়শই জিজ্ঞাসিত প্রশ্ন ও উত্তর (FAQ)
        </h1>
        <p className="text-sm text-[var(--ink-muted)] sm:text-base">
          স্মার্ট কৃষি AI কীভাবে কাজ করে, তথ্যের উৎস কী এবং কীভাবে সবচেয়ে ভালো উপকার পাবেন — সহজ বাংলায় জানুন।
        </p>
      </header>

      <section aria-label="প্রশ্ন ও উত্তর তালিকা" className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.q}
            className="krishi-card group overflow-hidden open:border-[var(--brand)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-extrabold text-[var(--ink)] select-none hover:bg-[var(--surface-muted)]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
              <span>{item.q}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-[var(--brand)] transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="border-t border-[var(--border)] bg-[var(--surface-muted)]/40 px-5 py-4 text-sm leading-relaxed text-[var(--ink-muted)]">
              {item.a}
            </div>
          </details>
        ))}
      </section>

      <section className="krishi-card-muted flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--ink)]">আরও কোনো প্রশ্ন আছে?</h2>
          <p className="text-sm text-[var(--ink-muted)]">সরাসরি আমাদের সাথে যোগাযোগ করুন অথবা AI সহায়ককে জিজ্ঞাসা করুন।</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/ai-assistant"
            className="inline-flex items-center rounded-[var(--radius-control)] bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--brand-dark)]"
          >
            AI সহায়ককে জিজ্ঞাসা করুন
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--brand)]"
          >
            যোগাযোগ করুন
          </Link>
        </div>
      </section>
    </div>
  );
}

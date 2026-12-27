'use client';

import Link from 'next/link';
import { BadgeCheck, Sprout, Star } from 'lucide-react';
import { formatBnNumber } from '@/lib/api';

export interface SlidingTestimonialItem {
  id: string;
  name: string;
  subtitle: string;
  quote: string;
  rating: number;
  cropNameBn?: string;
  isSample?: boolean;
}

interface SlidingTestimonialProps {
  title?: string;
  description?: string;
  items: SlidingTestimonialItem[];
  ctaHref?: string;
  ctaLabel?: string;
}

function getInitials(name: string) {
  const parts = String(name || 'কৃ')
    .trim()
    .split(/\s+/);
  return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}` : parts[0].slice(0, 2);
}

export function SlidingTestimonial({
  title = 'কৃষকদের অভিজ্ঞতা ও রিভিউ',
  description = 'সারা দেশের কৃষকদের বাস্তব চাষাবাদ, সার হিসাব, আবহাওয়া সতর্কতা ও লাভের অভিজ্ঞতা।',
  items,
  ctaHref = '/dashboard#reviews',
  ctaLabel = 'আপনার রিভিউ লিখুন',
}: SlidingTestimonialProps) {
  if (!items || items.length === 0) return null;

  // Ensure the marquee track is wide enough to loop seamlessly with zero gaps
  const repeatCount = items.length < 4 ? 4 : 2;
  const trackItems: SlidingTestimonialItem[] = [];
  for (let r = 0; r < repeatCount; r++) {
    items.forEach((item, i) => {
      trackItems.push({ ...item, id: `${item.id}-${r}-${i}` });
    });
  }

  return (
    <section
      aria-label="কৃষকদের অভিজ্ঞতা ও রিভিউ"
      className="w-full py-4 sm:py-6"
    >
      {/* Clean Centered Editorial Header (Consistent site-wide h2 scale) */}
      <div className="mx-auto mb-7 max-w-2xl px-2 text-center sm:mb-8">
        <span className="krishi-badge-soft mb-2.5">কৃষকদের মতামত</span>
        <h2 className="text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
          {title}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[var(--ink-muted)] sm:text-sm">
          {description}
        </p>
      </div>

      {/* Continuous Edge-Faded Horizontal Sliding Track */}
      <div
        className="relative w-full overflow-hidden py-2"
        style={{
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
      >
        <div className="animate-x-slider gap-4 sm:gap-5">
          {trackItems.map((testimonial) => (
            <article
              key={testimonial.id}
              className="flex w-[300px] shrink-0 grow-0 flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-strong)] bg-white shadow-[var(--shadow-card)] sm:w-[430px] lg:w-[500px]"
            >
              {/* Quote Body */}
              <div className="px-5 py-6 sm:px-6 sm:py-7">
                <div className="mb-3 flex items-center gap-0.5" aria-label={`রেটিং ${testimonial.rating} এর মধ্যে ৫`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating
                          ? 'fill-amber-400 text-amber-500'
                          : 'fill-slate-200 text-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-1.5 text-xs font-extrabold text-[var(--ink-muted)] tabular-nums">
                    {formatBnNumber(testimonial.rating)}.০
                  </span>
                </div>
                <p className="text-pretty text-base font-medium leading-relaxed tracking-tight text-[var(--ink)] sm:text-lg lg:text-xl">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
              </div>

              {/* Split Author + Crop/Badge Footer (21st.dev exact signature layout) */}
              <div className="flex items-stretch border-t border-[var(--border)] bg-[var(--surface-muted)]/45">
                <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 sm:px-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0c3e26] to-[#15803d] text-xs font-black text-amber-200">
                    {getInitials(testimonial.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-extrabold text-[var(--ink)] sm:text-base">
                      {testimonial.name}
                    </h3>
                    <p className="truncate text-xs text-[var(--ink-muted)]">
                      {testimonial.subtitle}
                    </p>
                  </div>
                </div>

                <div className="w-px bg-[var(--border)]" aria-hidden="true" />

                <div className="flex shrink-0 flex-col items-center justify-center gap-1 px-3 py-2 text-center sm:w-32 sm:px-4">
                  {testimonial.isSample ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ink-muted)]">
                      <Sprout className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                      নমুনা রিভিউ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--brand-dark)]">
                      <BadgeCheck className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                      যাচাইকৃত
                    </span>
                  )}
                  {testimonial.cropNameBn && (
                    <span className="max-w-[96px] truncate text-[10.5px] font-semibold text-[var(--ink-subtle)]">
                      {testimonial.cropNameBn}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Subtle Bottom CTA */}
      <div className="mt-5 text-center">
        <Link
          href={ctaHref}
          className="inline-flex items-center justify-center rounded-full border border-[var(--border-strong)] bg-white px-5 py-2 text-xs font-extrabold text-[var(--brand-dark)] shadow-sm transition hover:border-[var(--brand)] hover:bg-[var(--brand)] hover:text-white"
        >
          {ctaLabel} →
        </Link>
      </div>
    </section>
  );
}

export default SlidingTestimonial;

'use client';

import {
  SlidingTestimonial,
  type SlidingTestimonialItem,
} from '@/components/ui/sliding-testimonial';
import { formatBnNumber } from '@/lib/api';
import { useGetReviewsQuery } from '@/redux/features/reviews/reviewsApi';

export function ReviewSlider() {
  const { data: revRes, isFetching } = useGetReviewsQuery();
  const reviews = revRes?.data ?? [];

  if (isFetching && reviews.length === 0) {
    return <div className="h-64 animate-pulse rounded-2xl bg-emerald-100/60" />;
  }

  if (reviews.length === 0) return null;

  const items: SlidingTestimonialItem[] = reviews.map((r: any, idx: number) => ({
    id: String(r._id || idx),
    name: String(r.reviewerName || 'কৃষক বন্ধু').replace(/\s*\(নমুনা রিভিউ\)\s*/g, ''),
    subtitle: r.locationBn || 'বাংলাদেশ',
    quote: r.commentBn || '',
    rating: Number(r.rating) || 5,
    cropNameBn: r.cropNameBn || undefined,
    isSample: Boolean(r.isSample),
  }));

  return (
    <SlidingTestimonial
      title={`কৃষকদের অভিজ্ঞতা ও রিভিউ (${formatBnNumber(reviews.length)}টি)`}
      description="সারা দেশের কৃষকদের বাস্তব চাষাবাদ, সার হিসাব, আবহাওয়া সতর্কতা ও বাজারদরের অভিজ্ঞতা — মাউস রাখলে থামবে।"
      items={items}
      ctaHref="/dashboard#reviews"
      ctaLabel="আপনার অভিজ্ঞতা লিখুন"
    />
  );
}

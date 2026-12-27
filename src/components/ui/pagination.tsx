'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatBnNumber } from '@/lib/api';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i);
    }
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-4 sm:flex-row">
      <p className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
        মোট {formatBnNumber(total)}টির মধ্যে {formatBnNumber(start)}–{formatBnNumber(end)} দেখানো হচ্ছে
      </p>

      <nav aria-label="পৃষ্ঠা নেভিগেশন" className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          পূর্ববর্তী
        </button>

        {pages.map((p, idx) => {
          const prev = pages[idx - 1];
          const showGap = prev && p - prev > 1;
          return (
            <span key={p} className="inline-flex items-center gap-1.5">
              {showGap && <span className="px-1 text-xs text-[var(--ink-subtle)]">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={`min-h-[36px] min-w-[36px] rounded-lg border px-2.5 text-xs font-extrabold tabular-nums transition ${
                  p === page
                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white shadow-xs'
                    : 'border-[var(--border)] bg-white text-[var(--ink)] hover:border-[var(--brand)]'
                }`}
              >
                {formatBnNumber(p)}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-bold text-[var(--ink)] transition hover:border-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          পরবর্তী
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

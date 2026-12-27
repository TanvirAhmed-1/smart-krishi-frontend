'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronsUpDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
  searchText?: string;
  imageUrl?: string;
}

interface SearchableSelectProps {
  id?: string;
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  /** Auto-enabled only when options.length > 7 (or pass explicitly) */
  searchable?: boolean;
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = 'নির্বাচন করুন...',
  searchPlaceholder = 'লিখে খুঁজুন...',
  emptyText = 'কিছু পাওয়া যায়নি',
  disabled = false,
  className,
  ariaLabel,
  searchable,
}: SearchableSelectProps) {
  const isSearchable = searchable ?? options.length > 7;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const hay = `${opt.label} ${opt.sublabel || ''} ${opt.searchText || ''} ${opt.value}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (open && isSearchable) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open) {
      setQuery('');
    }
  }, [open, isSearchable]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[highlightIdx]) {
      e.preventDefault();
      handleSelect(filtered[highlightIdx].value);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-900 shadow-xs transition-colors',
          'hover:border-slate-300',
          'focus-visible:border-emerald-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-600/15',
          open && 'border-emerald-600 ring-3 ring-emerald-600/15',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {selected?.imageUrl && (
            <img
              src={selected.imageUrl}
              alt=""
              className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-black/10"
            />
          )}
          <span className={cn('truncate', selected ? 'font-medium text-slate-900' : 'text-slate-400')}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        {isSearchable ? (
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        ) : (
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150',
              open && 'rotate-180',
            )}
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          {/* Search Input (shown ONLY for long option lists or searchable={true}) */}
          {isSearchable && (
            <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                className="min-h-0 h-8 w-full border-0 bg-transparent p-0 text-sm text-slate-900 shadow-none placeholder:text-slate-400 focus:outline-none focus:ring-0 focus-visible:ring-0"
              />
              {query && (
                <button
                  type="button"
                  aria-label="সার্চ মুছুন"
                  onClick={() => setQuery('')}
                  className="min-h-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Options List */}
          <ul className="max-h-64 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-6 text-center text-xs text-slate-500">{emptyText}</li>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isActive = idx === highlightIdx;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setHighlightIdx(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={cn(
                        'flex min-h-[40px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                        isActive ? 'bg-emerald-50 text-emerald-950' : 'text-slate-800 hover:bg-slate-50',
                        isSelected && 'font-bold text-emerald-900',
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2.5">
                        {opt.imageUrl && (
                          <img
                            src={opt.imageUrl}
                            alt=""
                            className="h-6 w-6 shrink-0 rounded-md object-cover ring-1 ring-black/10"
                          />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{opt.label}</span>
                          {opt.sublabel && (
                            <span className="block truncate text-[11px] font-normal text-slate-500">
                              {opt.sublabel}
                            </span>
                          )}
                        </span>
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

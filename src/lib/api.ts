export interface DataProvenance {
  sourceName: string;
  sourceUrl: string;
  geographicLevel: 'FARM_EXACT' | 'UPAZILA' | 'DISTRICT' | 'AEZ' | 'NATIONAL';
  measurementType: string;
  lastSyncedAt: string;
  coveragePercent: number;
  limitations: string[];
  attribution?: string;
}

export interface ProvenanceEnvelope<T> {
  data: T;
  provenance: DataProvenance;
  resolvedLocation?: any;
}

const API_BASE =
  typeof window === 'undefined'
    ? process.env.NEXT_PUBLIC_BACKEND_URL
      ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1`
      : 'http://localhost:4000/api/v1'
    : '/api/v1';

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export function formatBnNumber(n: number | string | null | undefined): string {
  if (n === null || n === undefined || n === '') return '—';
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(n).replace(/[0-9]/g, (d) => map[d]);
}

export function formatBdt(amount: number): string {
  return `৳${formatBnNumber(Math.round(amount).toLocaleString('en-US'))}`;
}

export function formatWaterReqBn(val?: string | null): string {
  if (!val) return 'মাঝারি (পরিমিত সেচ)';
  const v = val.trim();
  const map: Record<string, string> = {
    High: 'বেশি (নিয়মিত সেচ প্রয়োজন)',
    'Medium-High': 'মাঝারি থেকে বেশি (সম্পূরক সেচ)',
    'Medium-High (Rainfed + Supplemental)': 'মাঝারি থেকে বেশি (বৃষ্টি ও সম্পূরক সেচ)',
    Medium: 'মাঝারি (পরিমিত সেচ)',
    'Low-Medium': 'কম থেকে মাঝারি (অল্প সেচ)',
    Low: 'কম (অল্প পানিতেই চাষযোগ্য)',
  };
  return map[v] || v;
}

export function formatSalinityBn(val?: string | null): string {
  if (!val) return 'কম (লবণাক্ত জমিতে ভালো হয় না)';
  const v = val.trim();
  const map: Record<string, string> = {
    Low: 'কম (লবণাক্ত জমিতে ভালো হয় না)',
    'Low (Use BRRI dhan67/97 in saline zones)': 'কম (লবণাক্ত এলাকায় ব্রি ধান৬৭/৯৭ চাষ করুন)',
    'Low-Moderate': 'কম থেকে মাঝারি (হালকা লবণাক্ততা সহনশীল)',
    Moderate: 'মাঝারি (লবণাক্ততা সহনশীল)',
    High: 'বেশি (উচ্চ লবণাক্ততা সহনশীল)',
  };
  return map[v] || v;
}

export function formatLandTypeBn(val?: string | null): string {
  const map: Record<string, string> = {
    High: 'উঁচু জমি',
    'Medium High': 'মাঝারি উঁচু জমি',
    'Medium Low': 'মাঝারি নিচু জমি',
    Low: 'নিচু জমি',
  };
  return (val && map[val]) || val || 'মাঝারি উঁচু জমি';
}

export function formatUnitBn(val?: string | null): string {
  const map: Record<string, string> = {
    decimal: 'শতক',
    bigha: 'বিঘা',
    acre: 'একর',
    hectare: 'হেক্টর',
  };
  return (val && map[val]) || val || 'বিঘা';
}

export function formatSeasonBn(val?: string | null): string {
  if (!val) return 'রবি (শীত)';
  const map: Record<string, string> = {
    Robi: 'রবি',
    'Kharif-1': 'খরিফ-১',
    'Kharif-2': 'খরিফ-২',
  };
  return map[val] || val;
}

export function formatSeasonsListBn(seasons?: string[]): string {
  if (!Array.isArray(seasons) || seasons.length === 0) return 'রবি';
  return seasons.map((s) => formatSeasonBn(s)).join(', ');
}

export function formatFloodRiskBn(val?: string | null): string {
  if (!val) return 'মাঝারি';
  const v = val.trim().toLowerCase();
  const map: Record<string, string> = {
    low: 'কম',
    'low-medium': 'কম থেকে মাঝারি',
    medium: 'মাঝারি',
    'medium-high': 'মাঝারি-বেশি',
    high: 'বেশি',
  };
  return map[v] || val;
}

export function formatSoilTextureBn(val?: string | null): string {
  if (!val) return 'দোআঁশ মাটি';
  const replacements: Array<[RegExp, string]> = [
    [/silt\s+loam\s+to\s+silty\s+clay\s+loam/gi, 'পলি দোআঁশ থেকে এঁটেল পলি দোআঁশ'],
    [/sandy\s+loam\s+to\s+silt\s+loam/gi, 'বেলে দোআঁশ থেকে পলি দোআঁশ'],
    [/silty\s+clay\s+loam/gi, 'এঁটেল পলি দোআঁশ'],
    [/sandy\s+clay\s+loam/gi, 'বেলে এঁটেল দোআঁশ'],
    [/clay\s+loam/gi, 'এঁটেল দোআঁশ'],
    [/silt\s+loam/gi, 'পলি দোআঁশ'],
    [/sandy\s+loam/gi, 'বেলে দোআঁশ'],
    [/silty\s+clay/gi, 'পলি এঁটেল'],
    [/\bclay\b/gi, 'এঁটেল মাটি'],
    [/\bloam\b/gi, 'দোআঁশ মাটি'],
  ];
  let out = val;
  for (const [pattern, bn] of replacements) {
    out = out.replace(pattern, bn);
  }
  return out;
}

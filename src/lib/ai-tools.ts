import { tool } from 'ai';
import { z } from 'zod';

const BACKEND_BASE = (
  process.env.BACKEND_INTERNAL_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://127.0.0.1:4000'
).replace(/\/$/, '');

const CROP_CATEGORIES = [
  'cereal',
  'tuber',
  'oilseed',
  'pulse',
  'vegetable',
  'leafy-greens',
  'spice',
  'fiber',
  'fruit',
] as const;

const SEASONS = ['Robi', 'Kharif-1', 'Kharif-2'] as const;
const LAND_TYPES = ['High', 'Medium High', 'Medium Low', 'Low'] as const;
const LAND_UNITS = ['decimal', 'bigha', 'acre', 'hectare'] as const;
const VARIETY_SORTS = ['yield', 'resistance', 'duration'] as const;

const REDACTED_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'secret',
  'apiKey',
  'email',
  'phone',
  'ownerId',
  'userId',
]);

/** Recursively strips sensitive keys and truncates oversized arrays for safe LLM context. */
export function sanitizeOutput(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined || depth > 5) return value ?? null;
  if (typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeOutput(item, depth + 1));
  }
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (REDACTED_KEYS.has(k)) continue;
    clean[k] = sanitizeOutput(v, depth + 1);
  }
  return clean;
}

async function fetchBackend<T = any>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function resolveUpazilaId(
  upazilaId?: string,
  upazilaSearch?: string,
  fallbackId = '1',
): Promise<string> {
  if (upazilaId && /^\d+$/.test(upazilaId.trim())) {
    return upazilaId.trim();
  }
  const term = (upazilaSearch || upazilaId || '').trim().toLowerCase();
  if (!term) return fallbackId;

  const list = await fetchBackend<{ data?: Array<Record<string, any>> }>('/api/v1/locations/upazilas');
  const rows = list?.data || [];
  const exact = rows.find(
    (u) =>
      String(u.bnName || '').toLowerCase() === term ||
      String(u.name || '').toLowerCase() === term,
  );
  if (exact?.externalId) return String(exact.externalId);
  const partial = rows.find(
    (u) =>
      String(u.bnName || '').toLowerCase().includes(term) ||
      String(u.name || '').toLowerCase().includes(term),
  );
  return partial?.externalId ? String(partial.externalId) : fallbackId;
}

async function resolveCropSlug(cropQuery: string): Promise<string> {
  const cleaned = cropQuery.trim();
  if (!cleaned) return 'boro-rice';
  const list = await fetchBackend<{ data?: Array<Record<string, any>> }>(
    `/api/v1/crops?search=${encodeURIComponent(cleaned)}`,
  );
  const first = list?.data?.[0];
  if (first?.slug) return String(first.slug);
  return cleaned.toLowerCase().replace(/\s+/g, '-');
}

export function createSmartKrishiTools(defaultUpazilaId = '1') {
  return {
    searchCropsAndVarieties: tool({
      description:
        'Search the MongoDB catalog of 51 Bangladeshi crops and 80+ BRRI/BARI/BINA varieties by crop name (Bangla or English), crop slug, category, season, or disease resistance/yield ranking. Always call this for crop guides, varieties, diseases, or cultivation questions.',
      inputSchema: z.object({
        search: z.string().optional().describe('Crop name or keyword in Bangla or English (e.g. আলু, tomato, সরিষা, ধান)'),
        cropSlug: z.string().optional().describe('Exact crop slug (e.g. potato, boro-rice, tomato, mustard)'),
        category: z.enum(CROP_CATEGORIES).optional().describe('Optional crop category slug'),
        season: z.enum(SEASONS).optional().describe('Optional Bangladesh agricultural season'),
        sortVarietiesBy: z.enum(VARIETY_SORTS).optional().describe('Sort matching varieties by yield, resistance, or duration'),
      }),
      execute: async ({ search, cropSlug, category, season, sortVarietiesBy }) => {
        try {
          let targetSlug = cropSlug?.trim();
          if (!targetSlug && search && !category && !season) {
            const direct = await fetchBackend<{ data?: Array<Record<string, any>> }>(
              `/api/v1/crops?search=${encodeURIComponent(search.trim())}`,
            );
            if (direct?.data?.length === 1 && direct.data[0].slug) {
              targetSlug = String(direct.data[0].slug);
            }
          }

          if (targetSlug) {
            const [cropRes, varRes] = await Promise.all([
              fetchBackend<{ data?: any; provenance?: any }>(`/api/v1/crops/${encodeURIComponent(targetSlug)}`),
              fetchBackend<{ data?: any[] }>(
                `/api/v1/varieties?cropSlug=${encodeURIComponent(targetSlug)}${sortVarietiesBy ? `&sort=${sortVarietiesBy}` : ''}`,
              ),
            ]);
            if (cropRes?.data) {
              const c = cropRes.data;
              return sanitizeOutput({
                mode: 'CROP_DETAIL',
                slug: c.slug,
                nameBn: c.nameBn,
                nameEn: c.nameEn,
                scientificName: c.scientificName,
                categoryBn: c.categoryBn,
                seasons: c.seasons,
                durationDays: c.durationDays,
                optimalPh: c.optimalPh,
                optimalTempC: c.optimalTempC,
                waterRequirement: c.waterRequirement,
                salinityTolerance: c.salinityTolerance,
                expectedYieldTonPerHa: c.expectedYieldTonPerHa,
                estimatedCostPerHaBdt: c.estimatedCostPerHaBdt,
                fertilizerKgPerHa: c.fertilizerKgPerHa,
                landPreparationBn: c.landPreparationBn,
                seedManagementBn: c.seedManagementBn,
                harvestGuideBn: c.harvestGuideBn,
                diseases: (c.diseases || []).slice(0, 5),
                varieties: (varRes?.data || c.varieties || []).slice(0, 8),
                sourceAttribution: c.sourceAttribution,
                detailPageUrl: `/crops/${c.slug}`,
              });
            }
          }

          const qs = new URLSearchParams();
          if (category) qs.set('category', category);
          if (season) qs.set('season', season);
          if (search) qs.set('search', search.trim());

          const listRes = await fetchBackend<{ data?: Array<Record<string, any>>; provenance?: any }>(
            `/api/v1/crops${qs.toString() ? `?${qs.toString()}` : ''}`,
          );
          let items = listRes?.data || [];
          let fallbackUsed = false;

          if (items.length === 0) {
            fallbackUsed = true;
            const relaxed = await fetchBackend<{ data?: Array<Record<string, any>> }>('/api/v1/crops');
            items = relaxed?.data || [];
          }

          return sanitizeOutput({
            mode: 'CROP_LIST',
            matchedCount: fallbackUsed ? 0 : items.length,
            fallbackUsed,
            note: fallbackUsed
              ? 'সঠিক মিল পাওয়া যায়নি; তাই ক্যাটালগ থেকে প্রাসঙ্গিক বিকল্প ফসল দেখানো হচ্ছে।'
              : undefined,
            crops: items.slice(0, 12).map((c) => ({
              slug: c.slug,
              nameBn: c.nameBn,
              nameEn: c.nameEn,
              categoryBn: c.categoryBn,
              seasons: c.seasons,
              durationDays: c.durationDays,
              expectedYieldTonPerHa: c.expectedYieldTonPerHa,
              waterRequirement: c.waterRequirement,
              detailPageUrl: `/crops/${c.slug}`,
            })),
            source: listRes?.provenance?.sourceName || 'MongoDB Verified Bangladesh Crop Catalog',
          });
        } catch {
          return {
            error: true,
            message: 'ফসলের ডাটাবেস থেকে তথ্য আনতে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে /crops পেজ দেখুন।',
            detailPageUrl: '/crops',
          };
        }
      },
    }),

    getLocationSmartRecommendations: tool({
      description:
        'Get BARC AEZ, soil pH, weather compatibility, and ranked crop recommendations with cost/yield/profit estimates for a Bangladesh upazila/district.',
      inputSchema: z.object({
        upazilaId: z.string().optional().describe('Upazila ID (uses active dashboard location if omitted)'),
        upazilaSearch: z.string().optional().describe('Bangladesh upazila name in Bangla or English (e.g. দেবিদ্বার, Bogura, Sylhet)'),
        season: z.enum(SEASONS).optional().describe('Target season (Robi, Kharif-1, Kharif-2)'),
        landType: z.enum(LAND_TYPES).optional().describe('Land elevation class'),
        irrigationAvailable: z.boolean().optional().describe('Whether irrigation is available'),
        area: z.number().positive().optional().describe('Land area numeric amount (default 1)'),
        unit: z.enum(LAND_UNITS).optional().describe('Land area unit (decimal, bigha, acre, hectare)'),
      }),
      execute: async ({
        upazilaId,
        upazilaSearch,
        season,
        landType,
        irrigationAvailable,
        area,
        unit,
      }) => {
        try {
          const resolvedId = await resolveUpazilaId(upazilaId, upazilaSearch, defaultUpazilaId);
          const qs = new URLSearchParams({ upazilaId: resolvedId });
          if (season) qs.set('season', season);
          if (landType) qs.set('landType', landType);
          if (irrigationAvailable !== undefined) qs.set('irrigationAvailable', String(irrigationAvailable));
          if (area) qs.set('area', String(area));
          if (unit) qs.set('unit', unit);

          const res = await fetchBackend<{ data?: any; provenance?: any }>(
            `/api/v1/recommendations/crops?${qs.toString()}`,
          );
          if (!res?.data) {
            return {
              error: true,
              message: 'ফসল সুপারিশ ইঞ্জিন থেকে ডাটা পাওয়া যায়নি।',
              recommendationsUrl: '/recommendations',
            };
          }

          const d = res.data;
          const recs = Array.isArray(d.recommendations) ? d.recommendations : [];
          return sanitizeOutput({
            location: d.location,
            aez: d.aez,
            season: d.activeSeason || season,
            soilSummary: d.soil,
            topRecommendations: recs.slice(0, 6).map((r: any) => ({
              slug: r.slug || r.cropSlug,
              nameBn: r.nameBn,
              nameEn: r.nameEn,
              suitabilityCategory: r.suitabilityCategory,
              suitabilityScore: r.suitabilityScore ?? r.score,
              expectedYield: r.expectedYield,
              estimatedCostBdt: r.estimatedCostBdt,
              expectedRevenueBdt: r.expectedRevenueBdt,
              estimatedProfitBdt: r.estimatedProfitBdt,
              riskLevel: r.riskLevel,
              explanationBn: r.explanationBn || r.reasonsBn,
              detailPageUrl: `/crops/${r.slug || r.cropSlug}`,
            })),
            recommendationsPageUrl: '/recommendations',
            source: res.provenance?.sourceName,
          });
        } catch {
          return {
            error: true,
            message: 'এলাকাভিত্তিক সুপারিশ আনতে সমস্যা হয়েছে।',
            recommendationsPageUrl: '/recommendations',
          };
        }
      },
    }),

    getWeatherAndPlantingAdvice: tool({
      description:
        'Fetch live Open-Meteo current weather, 10-day forecast, agricultural weather advisories, and optional 5-day planting window safety check for a specific crop.',
      inputSchema: z.object({
        upazilaId: z.string().optional().describe('Upazila ID if known'),
        upazilaSearch: z.string().optional().describe('Upazila name in Bangla or English'),
        cropSlug: z.string().optional().describe('Optional crop name or slug (e.g. tomato, potato) to check 5-day planting safety'),
      }),
      execute: async ({ upazilaId, upazilaSearch, cropSlug }) => {
        try {
          const resolvedId = await resolveUpazilaId(upazilaId, upazilaSearch, defaultUpazilaId);
          const weatherRes = await fetchBackend<any>(
            `/api/v1/weather?upazilaId=${encodeURIComponent(resolvedId)}`,
          );

          let plantingCheck: any = null;
          if (cropSlug) {
            const slug = await resolveCropSlug(cropSlug);
            const pRes = await fetchBackend<{ data?: any }>(
              `/api/v1/crops/${encodeURIComponent(slug)}/planting-check?upazilaId=${encodeURIComponent(resolvedId)}`,
            );
            plantingCheck = pRes?.data || null;
          }

          if (!weatherRes?.data) {
            return {
              error: true,
              message: 'আবহাওয়া সেবা সাময়িকভাবে অনুপলব্ধ।',
              weatherPageUrl: '/weather',
            };
          }

          const w = weatherRes.data;
          return sanitizeOutput({
            location: weatherRes.resolvedLocation,
            current: w.current,
            forecastNext5Days: (w.forecastDaily || []).slice(0, 5),
            agriculturalAdvisories: w.advisories || [],
            plantingCheck,
            weatherPageUrl: '/weather',
            attribution: 'Weather by Open-Meteo.com (CC BY 4.0)',
          });
        } catch {
          return {
            error: true,
            message: 'আবহাওয়ার লাইভ তথ্য আনতে সমস্যা হয়েছে।',
            weatherPageUrl: '/weather',
          };
        }
      },
    }),

    calculateSoilFertilizerAndIrrigation: tool({
      description:
        'Calculate verified BARC fertilizer doses (Urea, TSP, MoP, Gypsum, Zinc), inspect regional ISRIC SoilGrids/SRDI soil pH & texture, and get weather-aware irrigation advice for a specific crop and land area.',
      inputSchema: z.object({
        cropQuery: z.string().describe('Crop name or slug (e.g. আলু, boro-rice, potato, tomato)'),
        area: z.number().positive().default(1).describe('Land area numeric amount (default 1)'),
        unit: z.enum(LAND_UNITS).default('bigha').describe('Land measurement unit'),
        upazilaId: z.string().optional().describe('Upazila ID for soil & irrigation moisture'),
        upazilaSearch: z.string().optional().describe('Upazila name in Bangla or English'),
      }),
      execute: async ({ cropQuery, area, unit, upazilaId, upazilaSearch }) => {
        try {
          const [resolvedId, slug] = await Promise.all([
            resolveUpazilaId(upazilaId, upazilaSearch, defaultUpazilaId),
            resolveCropSlug(cropQuery),
          ]);

          const [fertRes, soilRes, irrigRes] = await Promise.all([
            fetchBackend<{ data?: any; provenance?: any }>(
              `/api/v1/soil/fertilizer-calculator?cropSlug=${encodeURIComponent(slug)}&area=${area}&unit=${unit}`,
            ),
            fetchBackend<{ data?: any; provenance?: any }>(
              `/api/v1/soil/profile?upazilaId=${encodeURIComponent(resolvedId)}`,
            ),
            fetchBackend<{ data?: any }>(
              `/api/v1/irrigation/recommendation?upazilaId=${encodeURIComponent(resolvedId)}&cropSlug=${encodeURIComponent(slug)}&area=${area}&unit=${unit}`,
            ),
          ]);

          return sanitizeOutput({
            cropSlug: slug,
            requestedArea: { area, unit },
            fertilizerPlan: fertRes?.data || null,
            fertilizerSource: fertRes?.provenance?.sourceName || 'BARC Fertilizer Recommendation Guide',
            soilProfile: soilRes?.data || null,
            soilSource: soilRes?.provenance?.sourceName,
            irrigationAdvice: irrigRes?.data || null,
            cropDetailUrl: `/crops/${slug}`,
          });
        } catch {
          return {
            error: true,
            message: 'সার ও সেচ হিসাব করতে সমস্যা হয়েছে।',
            cropsPageUrl: '/crops',
          };
        }
      },
    }),

    getMarketPricesYieldsAndProfit: tool({
      description:
        'Retrieve DAM agricultural market price baselines, FAOSTAT Bangladesh historical yield statistics (2018-2024), and optional profit/break-even calculation.',
      inputSchema: z.object({
        cropQuery: z.string().optional().describe('Crop or commodity name in Bangla/English (e.g. আলু, Rice, পেঁয়াজ, potato)'),
        area: z.number().positive().optional().describe('Optional land area numeric amount (default 1)'),
        unit: z.enum(LAND_UNITS).optional().describe('Optional land unit (default bigha)'),
        expectedPricePerKg: z.number().positive().optional().describe('Optional expected selling price in BDT per kg'),
        expectedYieldTonPerHa: z.number().positive().optional().describe('Optional expected yield in ton per hectare'),
        estimatedCostBdt: z.number().nonnegative().optional().describe('Optional total cost override in BDT'),
      }),
      execute: async ({
        cropQuery,
        area,
        unit,
        expectedPricePerKg,
        expectedYieldTonPerHa,
        estimatedCostBdt,
      }) => {
        try {
          const [pricesRes, yieldsRes] = await Promise.all([
            fetchBackend<{ data?: any[]; provenance?: any }>('/api/v1/market-yield/market-prices'),
            fetchBackend<{ data?: any[]; provenance?: any }>(
              `/api/v1/market-yield/yields${cropQuery ? `?item=${encodeURIComponent(cropQuery.trim())}` : ''}`,
            ),
          ]);

          const q = (cropQuery || '').trim().toLowerCase();
          const allPrices = pricesRes?.data || [];
          const filteredPrices = q
            ? allPrices.filter(
                (p) =>
                  String(p.slug || '').toLowerCase().includes(q) ||
                  String(p.nameEn || '').toLowerCase().includes(q) ||
                  String(p.nameBn || '').toLowerCase().includes(q),
              )
            : allPrices;

          let profitSummary: any = null;
          if (cropQuery && (area || expectedPricePerKg || estimatedCostBdt !== undefined)) {
            const cropSlug = await resolveCropSlug(cropQuery);
            const profRes = await fetchBackend<{ data?: any }>('/api/v1/market-yield/profit-calculator', {
              method: 'POST',
              body: JSON.stringify({
                cropSlug,
                area: area || 1,
                unit: unit || 'bigha',
                ...(expectedPricePerKg ? { sellingPriceBdtPerKg: expectedPricePerKg } : {}),
                ...(expectedYieldTonPerHa ? { expectedYieldTonPerHa } : {}),
                ...(estimatedCostBdt !== undefined ? { costs: { other: estimatedCostBdt } } : {}),
              }),
            });
            profitSummary = profRes?.data || null;
          }

          return sanitizeOutput({
            marketPrices: (filteredPrices.length > 0 ? filteredPrices : allPrices).slice(0, 10),
            marketCoverageNote: pricesRes?.provenance?.limitations || [
              'DAM ভিত্তিমূল্য সংরক্ষিত তথ্য; বিক্রির নিশ্চয়তা নয়।',
            ],
            faostatHistoricalYields: (yieldsRes?.data || []).slice(0, 12),
            faostatNote:
              'FAOSTAT জাতীয় পর্যায়ের (বাংলাদেশ) ঐতিহাসিক ফলন ডাটা; এটি উপজেলা পর্যায়ের গড় নয়।',
            profitSummary,
            marketProfitPageUrl: '/market-profit',
          });
        } catch {
          return {
            error: true,
            message: 'বাজারদর ও ফলন ডাটা আনতে সমস্যা হয়েছে।',
            marketProfitPageUrl: '/market-profit',
          };
        }
      },
    }),
  };
}

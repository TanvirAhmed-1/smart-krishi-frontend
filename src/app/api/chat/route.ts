import { createGoogleGenerativeAI } from '@ai-sdk/google';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai';
import { z } from 'zod';
import { createSmartKrishiTools } from '@/lib/ai-tools';
import { checkIpRateLimit, extractClientIp } from '@/lib/rateLimit';

export const maxDuration = 30;

const RequestBodySchema = z.object({
  messages: z.array(z.any()).min(1, 'At least one message is required'),
  locationContext: z
    .object({
      upazilaId: z.string().optional(),
      labelBn: z.string().optional(),
      lat: z.number().optional(),
      lon: z.number().optional(),
    })
    .optional(),
  currentPage: z.string().max(120).optional(),
});

function buildSystemPrompt(locationLabel?: string, upazilaId?: string, currentPage?: string): string {
  return `You are **Smart Krishi AI (স্মার্ট কৃষি AI)** — Bangladesh's trusted, practical agricultural decision-support assistant.

Current farmer context from the app:
- Active selected location: ${locationLabel || 'দেবিদ্বার (Debidwar)'} (upazilaId: ${upazilaId || '1'})
- Active app page: ${currentPage || '/'}

STRICT GROUNDING & TOOL RULES:
1. **ALWAYS call the right tool(s) FIRST** before answering any domain question about crops, varieties, fertilizers, soil, irrigation, weather, market prices, yields, or profit. Never guess crop statistics, fertilizer kg doses, or weather numbers from memory.
2. **100% Tool-Grounded (Zero Hallucination):** Cite ONLY facts returned by tools. Clearly distinguish regional/national FAOSTAT baselines vs live Open-Meteo weather vs BARC/BRRI/BARI guidelines. State uncertainty explicitly when local lab soil tests or DAM live market data are unavailable.
3. **Safety Rules:**
   - Never invent fertilizer quantities — always use \`calculateSoilFertilizerAndIrrigation\`.
   - For crop disease or pest questions, mention safe IPM practices and advise consulting the nearest Upazila Agriculture Officer for uncertain/severe cases.
   - Predicted market prices are estimates, never guaranteed selling prices.
4. **Formatting & Language:**
   - Reply primarily in warm, clear, simple **Bangla** (unless the farmer writes purely in English).
   - Structure answers cleanly with bullet points, bold key numbers, and clickable Markdown links to relevant app pages (e.g. \`[বিস্তারিত ফসল গাইড](/crops/potato)\`, \`[আবহাওয়া ড্যাশবোর্ড](/weather)\`, \`[ফসল সুপারিশ](/recommendations)\`, \`[বাজার ও লাভ ক্যালকুলেটর](/market-profit)\`).
5. **Scope Guardrail:** If asked completely off-topic questions unrelated to Bangladesh farming, agriculture, weather, soil, crops, markets, or Smart Krishi AI features, politely explain in one short sentence that you are specialized in agriculture and steer back with a helpful farming suggestion.`;
}

function formatStreamError(error: unknown): string {
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('quota') || msg.includes('429') || msg.includes('resource_exhausted')) {
      return 'Gemini API-এর কোটা সীমা সাময়িকভাবে শেষ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
    }
    if (msg.includes('api key') || msg.includes('401') || msg.includes('403') || msg.includes('unauthorized')) {
      return 'Google Gemini API Key সঠিক নয় বা অনুমতি পাওয়া যায়নি। .env.local পরীক্ষা করুন।';
    }
    if (msg.includes('abort')) {
      return 'উত্তর তৈরি থামানো হয়েছে।';
    }
  }
  return 'সার্ভার থেকে উত্তর আনতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন (Retry)।';
}

export async function POST(req: Request) {
  const clientIp = extractClientIp(req.headers);
  const rate = checkIpRateLimit(clientIp, 15, 60_000);

  if (!rate.allowed) {
    return Response.json(
      {
        error: `অনুরোধের সীমা পূর্ণ হয়েছে (প্রতি মিনিটে সর্বোচ্চ ১৫টি)। ${rate.retryAfterSeconds} সেকেন্ড পর আবার চেষ্টা করুন।`,
      },
      { status: 429, headers: rate.headers },
    );
  }

  const apiKey = (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    ''
  ).trim();

  if (!apiKey) {
    return Response.json(
      {
        error:
          'সার্ভারে GOOGLE_GENERATIVE_AI_API_KEY সেট করা নেই। smart-krishi-frontend/.env.local ফাইলে আপনার Gemini API Key যোগ করুন।',
      },
      { status: 503, headers: rate.headers },
    );
  }

  let parsedBody: z.infer<typeof RequestBodySchema>;
  try {
    const json = await req.json();
    const checked = RequestBodySchema.safeParse(json);
    if (!checked.success) {
      return Response.json(
        { error: 'অবৈধ অনুরোধের তথ্য। অনুগ্রহ করে আবার বার্তা পাঠান।' },
        { status: 400, headers: rate.headers },
      );
    }
    parsedBody = checked.data;
  } catch {
    return Response.json(
      { error: 'JSON তথ্য পড়া যায়নি।' },
      { status: 400, headers: rate.headers },
    );
  }

  const uiMessages = parsedBody.messages as UIMessage[];
  const defaultUpazilaId = parsedBody.locationContext?.upazilaId || '1';
  const tools = createSmartKrishiTools(defaultUpazilaId);
  const googleProvider = createGoogleGenerativeAI({ apiKey });
  const modelId = (process.env.GOOGLE_AI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();

  try {
    const modelMessages = await convertToModelMessages(uiMessages, { tools });

    const result = streamText({
      model: googleProvider(modelId),
      system: buildSystemPrompt(
        parsedBody.locationContext?.labelBn,
        defaultUpazilaId,
        parsedBody.currentPage,
      ),
      messages: modelMessages,
      tools,
      stopWhen: stepCountIs(5),
      maxRetries: 2,
      streamRetries: 2,
      abortSignal: req.signal,
    });

    const stream = toUIMessageStream({
      stream: result.stream,
      tools,
      originalMessages: uiMessages,
      onError: (err) => formatStreamError(err),
    });

    return createUIMessageStreamResponse({
      stream,
      headers: rate.headers,
    });
  } catch (err) {
    return Response.json(
      { error: formatStreamError(err) },
      { status: 500, headers: rate.headers },
    );
  }
}

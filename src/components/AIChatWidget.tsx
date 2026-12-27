'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import {
  DefaultChatTransport,
  getToolName,
  isTextUIPart,
  isToolUIPart,
} from 'ai';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useAppSelector } from '@/redux/hook';

const STARTER_PROMPTS = [
  'আমার এলাকায় এখন কোন ফসল চাষ করলে সবচেয়ে বেশি লাভ হবে?',
  '১ বিঘা জমিতে বোরো ধানের জাত ও সারের সঠিক পরিমাণ বলুন',
  'আগামী ৫ দিনের আবহাওয়ায় টমেটো বা আলু লাগানো নিরাপদ হবে কি?',
];

const TOOL_LABELS_BN: Record<string, { loading: string; done: string }> = {
  searchCropsAndVarieties: {
    loading: 'ফসল ও জাতের ডাটাবেস দেখা হচ্ছে...',
    done: 'ফসল ও জাতের তথ্য পাওয়া গেছে',
  },
  getLocationSmartRecommendations: {
    loading: 'এলাকার AEZ ও ফসল সুপারিশ যাচাই...',
    done: 'এলাকাভিত্তিক সুপারিশ তৈরি হয়েছে',
  },
  getWeatherAndPlantingAdvice: {
    loading: 'Open-Meteo লাইভ আবহাওয়া পরীক্ষা...',
    done: 'আবহাওয়া ও রোপণ তথ্য পাওয়া গেছে',
  },
  calculateSoilFertilizerAndIrrigation: {
    loading: 'BARC সার ও সেচের হিসাব করা হচ্ছে...',
    done: 'সার ও সেচের হিসাব পাওয়া গেছে',
  },
  getMarketPricesYieldsAndProfit: {
    loading: 'বাজারদর ও FAOSTAT ফলন তথ্য দেখা হচ্ছে...',
    done: 'বাজারদর ও ফলন তথ্য পাওয়া গেছে',
  },
};

function AiRobotMascot({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-sm"
    >
      <defs>
        <linearGradient id="krishiBotHead" x1="10" y1="12" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <linearGradient id="krishiBotVisor" x1="16" y1="24" x2="48" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06281c" />
          <stop offset="100%" stopColor="#02140e" />
        </linearGradient>
        <radialGradient id="krishiBotGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Antenna */}
      <line x1="32" y1="16" x2="32" y2="7" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="6" r="4.5" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5" />

      {/* Side ear pods */}
      <rect x="6" y="27" width="6" height="14" rx="3" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.2" />
      <rect x="52" y="27" width="6" height="14" rx="3" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.2" />

      {/* 3D rounded robot head */}
      <rect x="11" y="15" width="42" height="36" rx="14" fill="url(#krishiBotHead)" stroke="#a7f3d0" strokeWidth="1.8" />
      <path d="M18 18C26 16 38 16 46 18" stroke="white" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" />

      {/* Glass visor */}
      <rect x="16" y="22" width="32" height="19" rx="8" fill="url(#krishiBotVisor)" stroke="#34d399" strokeWidth="1.3" />

      {/* Glowing LED eyes */}
      <circle cx="25" cy="31" r="4.5" fill="#22d3ee" opacity="0.25" />
      <circle cx="39" cy="31" r="4.5" fill="#22d3ee" opacity="0.25" />
      <rect x="22" y="28" width="5.5" height="6" rx="2.75" fill="#5eead4" />
      <rect x="36.5" y="28" width="5.5" height="6" rx="2.75" fill="#5eead4" />
      <circle cx="23.8" cy="29.6" r="1.2" fill="#ffffff" />
      <circle cx="38.3" cy="29.6" r="1.2" fill="#ffffff" />

      {/* Friendly LED smile */}
      <path d="M27 36.5C29 38.5 35 38.5 37 36.5" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />

      {/* Agricultural leaf crest on chin */}
      <path d="M32 52C32 48 35 45 39 45C39 49 36 52 32 52Z" fill="#bef264" />
      <path d="M32 52C32 48 29 45 25 45C25 49 28 52 32 52Z" fill="#4ade80" />
    </svg>
  );
}

/** Renders bold, inline code, and clickable internal/external links cleanly without XSS risk. */
function renderInlineTokens(text: string, keyPrefix: string) {
  const tokenRegex =
    /(\[[^\]]+\]\((?:https?:\/\/|\/|mailto:|tel:)[^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`|(?:https?:\/\/[^\s)]+|mailto:[^\s)]+|tel:[+\d-]+))/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const k = `${keyPrefix}-${idx++}`;

    if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/')) {
          nodes.push(
            <Link
              key={k}
              href={href}
              className="font-semibold text-emerald-700 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-900"
            >
              {label}
            </Link>,
          );
        } else {
          nodes.push(
            <a
              key={k}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="font-semibold text-emerald-700 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-900"
            >
              {label}
            </a>,
          );
        }
      } else {
        nodes.push(token);
      }
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={k} className="font-bold text-emerald-950">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={k}
          className="rounded bg-emerald-100/80 px-1.5 py-0.5 font-mono text-[11px] text-emerald-900"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(
        <a
          key={k}
          href={token}
          target={token.startsWith('http') ? '_blank' : undefined}
          rel={token.startsWith('http') ? 'noopener noreferrer' : undefined}
          className="break-all font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
        >
          {token}
        </a>,
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function FormattedMessageText({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^([*\-•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([*\-•])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([*\-•])\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-1.5 list-disc space-y-1 pl-4 text-slate-800">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineTokens(item, `ul-${i}-${idx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-1.5 list-decimal space-y-1 pl-4 text-slate-800">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineTokens(item, `ol-${i}-${idx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-1 leading-relaxed text-slate-800">
        {renderInlineTokens(trimmed.replace(/^#{1,4}\s+/, ''), `p-${i}`)}
      </p>,
    );
    i += 1;
  }

  return <div className="space-y-1 text-[13px]">{blocks}</div>;
}

export function AIChatWidget() {
  const pathname = usePathname();
  const location = useAppSelector((state) => state.location);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const locationRef = useRef({
    upazilaId: location.upazilaId,
    labelBn: location.labelBn,
    lat: location.lat,
    lon: location.lon,
  });
  const pathnameRef = useRef(pathname || '/');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    locationRef.current = {
      upazilaId: location.upazilaId,
      labelBn: location.labelBn,
      lat: location.lat,
      lon: location.lon,
    };
  }, [location]);

  useEffect(() => {
    pathnameRef.current = pathname || '/';
  }, [pathname]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: () => ({
          locationContext: locationRef.current,
          currentPage: pathnameRef.current,
        }),
      }),
    [],
  );

  const {
    messages,
    sendMessage,
    stop,
    setMessages,
    regenerate,
    clearError,
    status,
    error,
  } = useChat({ transport });

  const isGenerating = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (isOpen && (messages.length > 0 || Boolean(error))) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, status, error, isOpen]);

  const handleSend = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isGenerating) return;
    if (!textOverride) setInput('');
    await sendMessage({ text: trimmed });
  };

  const handleVoiceInput = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('এই ব্রাউজারে বাংলা ভয়েস টাইপিং সমর্থিত নয়।');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'bn-BD';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e: any) => {
      const spoken = e?.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  const speakMessage = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === id) {
      setSpeakingId(null);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text.replace(/[*`#[\]()]/g, ' '));
    utter.lang = 'bn-BD';
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <div className="fixed bottom-[4.75rem] right-3 z-30 flex flex-col items-end sm:right-4 xl:bottom-6 xl:right-6">
      {isOpen && (
        <section
          aria-label="স্মার্ট কৃষি AI চ্যাট সহায়ক"
          className="mb-3 flex h-[min(78dvh,560px)] w-[calc(100vw-2rem)] sm:w-[410px] flex-col overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl shadow-emerald-950/20"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-2 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative">
                <AiRobotMascot size={36} />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-emerald-900 bg-lime-400"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate text-sm font-extrabold tracking-tight">স্মার্ট কৃষি AI</h2>
                  <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                    Live DB
                  </span>
                </div>
                <p className="flex items-center gap-1 truncate text-[11px] text-emerald-100">
                  <MapPin className="h-3 w-3 shrink-0 text-lime-300" aria-hidden="true" />
                  <span className="truncate">{location.labelBn}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  disabled={isGenerating}
                  title="চ্যাট মুছুন"
                  aria-label="কথোপকথন মুছুন"
                  className="flex min-h-0 h-8 w-8 items-center justify-center rounded-full text-emerald-100 hover:bg-white/15 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="বন্ধ করুন"
                aria-label="AI চ্যাট বন্ধ করুন"
                className="flex min-h-0 h-8 w-8 items-center justify-center rounded-full text-emerald-100 hover:bg-white/15"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto bg-[#f6faf7] px-3.5 py-3 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-3 pt-1">
                <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <AiRobotMascot size={46} />
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-emerald-950">
                        আসসালামু আলাইকুম! আমি স্মার্ট কৃষি AI সহকারী
                      </p>
                      <p className="text-xs leading-relaxed text-slate-600">
                        আপনার নির্বাচিত এলাকা ({location.labelBn})-এর লাইভ আবহাওয়া, মাটির pH, MongoDB ফসল ডাটাবেস ও BARC সার গাইডলাইন দেখে নির্ভুল উত্তর দিই।
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                    শুরু করতে যেকোনো প্রশ্ন বাছুন:
                  </p>
                  {STARTER_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => handleSend(q)}
                      className="flex min-h-0 w-full items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-left text-xs font-semibold text-emerald-950 shadow-xs transition hover:border-emerald-500 hover:bg-emerald-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>{q}</span>
                    </button>
                  ))}
                </div>

                <Link
                  href="/ai-assistant"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/70 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ফসলের পাতার ছবি দিয়ে রোগ স্ক্যান করতে /ai-assistant পেজে যান →</span>
                </Link>
              </div>
            ) : (
              messages.map((m) => {
                const isUser = m.role === 'user';
                const fullText = m.parts
                  .filter(isTextUIPart)
                  .map((p) => p.text)
                  .join('\n');

                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-xs ${
                        isUser
                          ? 'rounded-br-sm bg-emerald-700 text-white'
                          : 'rounded-bl-sm border border-emerald-200 bg-white text-slate-900'
                      }`}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-[13px] leading-relaxed">{fullText}</p>
                      ) : (
                        <div className="space-y-2">
                          {m.parts.map((part, idx) => {
                            if (isToolUIPart(part)) {
                              const toolName = getToolName(part);
                              const labels = TOOL_LABELS_BN[toolName] || {
                                loading: 'ডাটাবেস যাচাই করা হচ্ছে...',
                                done: 'তথ্য পাওয়া গেছে',
                              };
                              const isDone = part.state === 'output-available';
                              const isErr = part.state === 'output-error';

                              return (
                                <div
                                  key={`${m.id}-tool-${idx}`}
                                  className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                    isErr
                                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                                      : isDone
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                        : 'border-sky-200 bg-sky-50 text-sky-800'
                                  }`}
                                >
                                  {isErr ? (
                                    <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  ) : isDone ? (
                                    <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden="true" />
                                  ) : (
                                    <Loader2 className="h-3 w-3 shrink-0 animate-spin text-sky-600" aria-hidden="true" />
                                  )}
                                  <span className="truncate">
                                    {isErr ? 'ডাটাবেস সতর্কতা' : isDone ? labels.done : labels.loading}
                                  </span>
                                </div>
                              );
                            }

                            if (isTextUIPart(part) && part.text.trim()) {
                              return (
                                <FormattedMessageText key={`${m.id}-txt-${idx}`} text={part.text} />
                              );
                            }

                            return null;
                          })}

                          {fullText.trim().length > 0 && !isGenerating && (
                            <div className="flex items-center justify-end gap-2 pt-1 border-t border-emerald-100">
                              <button
                                type="button"
                                onClick={() => speakMessage(m.id, fullText)}
                                className="inline-flex min-h-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                              >
                                <Volume2 className="h-3 w-3" aria-hidden="true" />
                                <span>{speakingId === m.id ? 'থামান' : 'শুনুন'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isGenerating && messages[messages.length - 1]?.role === 'user' && (
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 shadow-xs w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" aria-hidden="true" />
                <span>কৃষি ডাটা বিশ্লেষণ করা হচ্ছে...</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 shadow-xs"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <div className="flex-1 space-y-2">
                    <p className="font-semibold">
                      {(() => {
                        const raw = error.message || '';
                        if (raw.trim().startsWith('{')) {
                          try {
                            const parsed = JSON.parse(raw) as { error?: string };
                            if (parsed?.error) return parsed.error;
                          } catch {
                            /* fallback to raw */
                          }
                        }
                        return raw || 'উত্তর আনতে সমস্যা হয়েছে। আবার চেষ্টা করুন।';
                      })()}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => regenerate()}
                        className="inline-flex min-h-0 items-center gap-1 rounded-lg bg-rose-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-800"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>আবার চেষ্টা করুন</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => clearError()}
                        className="inline-flex min-h-0 items-center rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        বাদ দিন
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="border-t border-emerald-200 bg-white p-2.5"
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleVoiceInput}
                disabled={isGenerating}
                title="বাংলায় বলুন"
                aria-label="বাংলা ভয়েস ইনপুট"
                className={`flex min-h-0 h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                  listening
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                {listening ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isGenerating}
                placeholder="ফসল, সার, রোগ বা আবহাওয়া নিয়ে লিখুন..."
                aria-label="স্মার্ট কৃষি AI-কে প্রশ্ন লিখুন"
                className="min-h-0 h-10 flex-1 rounded-xl border border-emerald-200 bg-[#f8fbf9] px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none disabled:opacity-60"
              />

              {isGenerating ? (
                <button
                  type="button"
                  onClick={() => stop()}
                  title="উত্তর থামান"
                  aria-label="উত্তর তৈরি থামান"
                  className="flex min-h-0 h-10 shrink-0 items-center gap-1 rounded-xl bg-amber-600 px-3 text-xs font-bold text-white hover:bg-amber-700"
                >
                  <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>থামান</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  title="পাঠান"
                  aria-label="প্রশ্ন পাঠান"
                  className="flex min-h-0 h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'স্মার্ট কৃষি AI চ্যাট বন্ধ করুন' : 'স্মার্ট কৃষি AI চ্যাট খুলুন'}
        className={`group flex min-h-0 items-center gap-2.5 rounded-full border-2 border-emerald-300/80 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 p-2 pr-4 text-white shadow-xl shadow-emerald-950/30 transition hover:scale-[1.03] hover:shadow-2xl ${
          isOpen ? '' : 'animate-ai-float'
        }`}
      >
        <span className="relative flex items-center justify-center">
          <AiRobotMascot size={36} />
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-300 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-emerald-900 bg-lime-400" />
          </span>
        </span>
        <span className="flex flex-col items-start leading-tight">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
            Ask AI
          </span>
          <span className="text-xs font-extrabold text-white">কৃষি সহায়ক</span>
        </span>
      </button>
    </div>
  );
}

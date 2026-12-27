'use client';

import { useState } from 'react';
import { Bot, Mic, MicOff, Send } from 'lucide-react';
import { LocationSelector } from '@/components/LocationSelector';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ProvenanceBanner } from '@/components/ProvenanceBanner';
import { VoiceReadButton } from '@/components/VoiceReadButton';
import { useAppSelector } from '@/redux/hook';
import { useAskAiMutation } from '@/redux/features/ai/aiApi';

const QUICK_QUESTIONS = [
  'আমার এলাকায় বোরো ধানের কোন জাত ভালো হবে এবং সার কতটুকু লাগবে?',
  'আলুর মড়ক রোগ প্রতিরোধে কী করণীয়?',
  'বর্তমান আবহাওয়ায় সেচ দেওয়া উচিত হবে কি?',
];

export default function AiAssistantPage() {
  const location = useAppSelector((state) => state.location);
  const [question, setQuestion] = useState('');
  const [cropSlug, setCropSlug] = useState('');
  const [listening, setListening] = useState(false);

  const [askAiMutation, { data: responseEnv, isLoading: loading }] = useAskAiMutation();

  const startVoice = () => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert('এই ব্রাউজারে বাংলা ভয়েস টাইপিং সমর্থিত নয়।');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'bn-BD';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (e: any) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      setQuestion((prev) => (prev ? `${prev} ${text}` : text));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
  };

  const askAi = (qText?: string) => {
    const q = (qText ?? question).trim();
    if (!q) return;
    askAiMutation({
      question: q,
      upazilaId: location.upazilaId,
      cropSlug: cropSlug || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-emerald-950">
          বাংলা এআই কৃষি সহায়ক (Google Gemini + RTK Query)
        </h1>
        <p className="text-sm text-slate-600">
          আপনার এলাকার লাইভ আবহাওয়া, মাটির pH, AEZ এবং BRRI/BARI গাইডলাইন মিলিয়ে নিরাপদ বাংলায় পরামর্শ দেয়।
        </p>
      </div>

      <LocationSelector />

      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                setQuestion(q);
                askAi(q);
              }}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAi();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="ai-question" className="mb-1 block text-xs font-semibold text-slate-700">
                আপনার কৃষি বিষয়ক প্রশ্ন (বাংলায় লিখুন বা মাইক্রোফোনে বলুন)
              </label>
              <textarea
                id="ai-question"
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="যেমন: আমার ১ বিঘা জমিতে বোরো ধানের জন্য কত কেজি সার লাগবে?"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="ai-crop" className="mb-1 block text-xs font-semibold text-slate-700">
                নির্দিষ্ট ফসল (ঐচ্ছিক)
              </label>
              <SearchableSelect
                id="ai-crop"
                value={cropSlug}
                onChange={setCropSlug}
                placeholder="স্বয়ংক্রিয়ভাবে শনাক্ত করুন"
                searchPlaceholder="ফসলের নাম লিখুন..."
                ariaLabel="নির্দিষ্ট ফসল"
                options={[
                  { value: '', label: 'স্বয়ংক্রিয়ভাবে শনাক্ত করুন' },
                  { value: 'boro-rice', label: 'বোরো ধান (Boro Rice)' },
                  { value: 'aman-rice', label: 'আমন ধান (Aman Rice)' },
                  { value: 'potato', label: 'আলু (Potato)' },
                  { value: 'mustard', label: 'সরিষা (Mustard)' },
                  { value: 'maize', label: 'ভুট্টা (Maize)' },
                  { value: 'wheat', label: 'গম (Wheat)' },
                  { value: 'onion', label: 'পেঁয়াজ (Onion)' },
                  { value: 'tomato', label: 'টমেটো (Tomato)' },
                  { value: 'lentil', label: 'মসুর ডাল (Lentil)' },
                  { value: 'jute', label: 'পাট (Jute)' },
                ]}
              />

              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={startVoice}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900"
                >
                  {listening ? <MicOff className="h-4 w-4 text-red-600" /> : <Mic className="h-4 w-4" />}
                  {listening ? 'শুনছি...' : 'বাংলা ভয়েস'}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {loading ? 'উত্তর তৈরি হচ্ছে...' : 'জিজ্ঞাসা করুন'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {responseEnv && (
        <div className="space-y-4">
          <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2 font-extrabold text-emerald-950">
                <Bot className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <span>এআই পরামর্শ ({responseEnv.data.mode})</span>
              </div>
              <VoiceReadButton text={responseEnv.data.answerBn} />
            </div>

            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {responseEnv.data.answerBn}
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs">
              <p className="font-bold text-slate-700">ব্যবহৃত যাচাইকৃত সোর্স ও লাইভ কনটেক্সট:</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {responseEnv.data.citations.map((c: string) => (
                  <span
                    key={c}
                    className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 font-semibold text-emerald-900"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <ProvenanceBanner provenance={responseEnv.provenance} />
        </div>
      )}
    </div>
  );
}

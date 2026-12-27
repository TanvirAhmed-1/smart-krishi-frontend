'use client';

import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function VoiceReadButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'bn-BD';
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  return (
    <button
      type="button"
      onClick={toggleSpeak}
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
      aria-pressed={speaking}
    >
      {speaking ? (
        <>
          <VolumeX className="h-4 w-4" aria-hidden="true" />
          <span>পড়া থামান</span>
        </>
      ) : (
        <>
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>বাংলায় শুনুন</span>
        </>
      )}
    </button>
  );
}

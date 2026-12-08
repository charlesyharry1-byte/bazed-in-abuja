"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { useVoiceDictation } from "@/hooks/useVoiceDictation";
import { btnGold, field } from "@/components/ui/chrome";

export function VoiceCapture({
  label,
  hint,
  commitLabel,
  tone = "light",
  onFinal,
}: {
  label: string;
  hint: string;
  commitLabel: string;
  tone?: "light" | "dark";
  onFinal: (transcript: string) => void;
}) {
  const voice = useVoiceDictation();
  const [draft, setDraft] = useState("");
  const onFinalRef = useRef(onFinal);
  const wasListening = useRef(false);
  const liveRef = useRef("");
  const dark = tone === "dark";
  liveRef.current = voice.liveText;

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  useEffect(() => {
    if (wasListening.current && !voice.listening) {
      const text = liveRef.current.trim();
      if (text) onFinalRef.current(text);
    }
    wasListening.current = voice.listening;
  }, [voice.listening]);

  const fallback = voice.probed && (!voice.supported || Boolean(voice.error));
  const heard = voice.listening ? voice.liveText : voice.liveText || draft;

  return (
    <div className="space-y-3">
      {voice.probed && voice.supported && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => (voice.listening ? voice.stop() : voice.start())}
            className={
              voice.listening
                ? "mic-live inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-3.5 py-2.5 text-sm font-bold text-white"
                : btnGold
            }
          >
            {voice.listening ? <Square size={16} /> : <Mic size={16} />}
            {voice.listening ? "Stop listening" : label}
          </button>
          {voice.listening && (
            <span
              className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] ${
                dark ? "text-lime-300" : "text-emerald-700"
              }`}
            >
              <span className="live-dot h-2.5 w-2.5 rounded-full bg-lime-400 shadow-[0_0_12px_rgba(163,230,53,0.95)]" />
              Listening
            </span>
          )}
        </div>
      )}

      {(voice.listening || voice.liveText) && voice.supported && (
        <p
          className={`rounded-2xl border px-3 py-3 text-sm leading-6 ${
            dark
              ? "border-lime-400/30 bg-black/30 text-white"
              : "border-lime-400/50 bg-lime-400/10 text-slate-950"
          }`}
          aria-live="polite"
        >
          <span className={`mb-1 block text-[10px] font-bold uppercase tracking-[0.18em] ${dark ? "text-lime-300" : "text-emerald-700"}`}>
            {voice.listening ? "Hearing you" : "Heard"}
          </span>
          {heard || "…"}
        </p>
      )}

      {fallback && (
        <div className="space-y-2">
          <p className={`text-sm ${dark ? "text-white/70" : "text-slate-500"}`}>
            {voice.error ?? "Speech recognition is not available in this browser. Type the phrase instead."}
          </p>
          <textarea
            className={field}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={hint}
          />
          <button
            type="button"
            className={btnGold}
            disabled={!draft.trim()}
            onClick={() => onFinal(draft.trim())}
          >
            {commitLabel}
          </button>
        </div>
      )}
    </div>
  );
}

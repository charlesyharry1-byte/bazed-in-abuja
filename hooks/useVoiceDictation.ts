"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BAZE_RESTAURANTS, type MenuItem, type Restaurant } from "@/data/bazeCampusData";

type RecognitionResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type RecognitionEvent = {
  results: ArrayLike<RecognitionResult>;
};

type RecognitionErrorEvent = {
  error?: string;
};

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const host = window as Window & {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return host.SpeechRecognition ?? host.webkitSpeechRecognition ?? null;
}

const SMALL: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

function parseNumberWords(tokens: string[]) {
  let total = 0;
  let current = 0;
  let used = 0;
  let seen = false;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index].toLowerCase().replace(/[^a-z]/g, "");
    if (!token || token === "and") {
      if (!seen) return null;
      continue;
    }
    if (token in SMALL) {
      current += SMALL[token];
      seen = true;
      used = index + 1;
      continue;
    }
    if (token === "hundred") {
      current = (current || 1) * 100;
      seen = true;
      used = index + 1;
      continue;
    }
    if (token === "thousand") {
      total += (current || 1) * 1000;
      current = 0;
      seen = true;
      used = index + 1;
      continue;
    }
    break;
  }

  if (!seen || used === 0) return null;
  return { value: total + current, used };
}

function extractWordPrice(text: string) {
  const tokens = text.split(/\s+/).filter(Boolean);
  let best: { value: number; start: number; used: number } | null = null;

  for (let index = 0; index < tokens.length; index += 1) {
    const parsed = parseNumberWords(tokens.slice(index));
    if (!parsed || parsed.value < 100 || parsed.value > 5_000_000) continue;
    if (!best || parsed.used > best.used || (parsed.used === best.used && index >= best.start)) {
      best = { value: parsed.value, start: index, used: parsed.used };
    }
  }

  if (!best) return null;
  const rest = [...tokens.slice(0, best.start), ...tokens.slice(best.start + best.used)].join(" ");
  return { value: best.value, rest };
}

function cleanSpokenName(text: string) {
  return text
    .replace(/\b(naira|nairas|ngn)\b/gi, " ")
    .replace(/^(?:please\s+)?(?:order|add|dictate|item|menu item)\s+/i, "")
    .replace(/[.,!?;:]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Pull a dish name and a Nigerian naira amount out of a spoken phrase. */
export function parseSpokenMenuItem(phrase: string): { name: string; price: number | null } {
  let text = phrase.replace(/₦/g, " naira ").replace(/\s+/g, " ").trim();
  let price: number | null = null;

  const digit = /(?:(?:₦|naira)\s*)?(\d{1,3}(?:[, ]\d{3})+|\d{3,7})(?:\s*naira)?/gi;
  let match: RegExpExecArray | null = null;
  let found: RegExpExecArray | null = null;
  while ((match = digit.exec(text))) {
    const value = Number(match[1].replace(/[,\s]/g, ""));
    if (value >= 100 && value <= 5_000_000) found = match;
  }

  if (found) {
    price = Number(found[1].replace(/[,\s]/g, ""));
    text = `${text.slice(0, found.index)} ${text.slice(found.index + found[0].length)}`;
  } else {
    const spoken = extractWordPrice(text);
    if (spoken) {
      price = spoken.value;
      text = spoken.rest;
    }
  }

  return { name: cleanSpokenName(text), price };
}

const ORDER_STOP = new Set([
  "order",
  "please",
  "like",
  "want",
  "some",
  "from",
  "with",
  "and",
  "for",
  "the",
  "get",
  "can",
  "have",
  "just",
  "also",
  "plus",
  "food",
  "meal",
  "plate",
  "menu",
]);

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function wordsOf(value: string, dropStop: boolean) {
  return fold(value)
    .replace(/&/g, " and ")
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && (!dropStop || !ORDER_STOP.has(word)));
}

function restaurantMentioned(text: string, restaurant: Restaurant) {
  const lower = fold(text);
  const name = fold(restaurant.name);
  if (lower.includes(name)) return true;
  const words = name.split(/[^a-z0-9]+/).filter((word) => word && word !== "and" && word !== "the");
  const hits = words.filter((word) => new RegExp(`\\b${word}\\b`).test(lower));
  if (words.some((word) => word.length <= 2)) return hits.length === words.length && words.length > 0;
  return hits.length >= 2;
}

function tokenHits(query: string[], itemName: string) {
  const itemWords = wordsOf(itemName, true);
  const matched = itemWords.filter((word) =>
    query.some((probe) => probe === word || (probe.length >= 4 && (word.includes(probe) || probe.includes(word)))),
  );
  return [...new Set(matched)];
}

export type SpokenOrderLine = {
  item: MenuItem;
  restaurant: Restaurant;
};

export type SpokenOrderMatch = {
  heard: string;
  lines: SpokenOrderLine[];
  total: number;
};

function pickLines(query: string[], pool: MenuItem[]) {
  const remaining = new Set(query);
  const chosen: MenuItem[] = [];
  const used = new Set<string>();

  while (remaining.size && chosen.length < 4) {
    let best: { item: MenuItem; matched: string[]; score: number } | null = null;
    for (const item of pool) {
      if (used.has(item.id) || !item.available) continue;
      const matched = tokenHits([...remaining], item.name);
      if (!matched.length) continue;
      const strong = matched.some((token) => token.length >= 5) || matched.length >= 2;
      if (!strong) continue;
      const itemWordCount = Math.max(wordsOf(item.name, true).length, 1);
      const score = matched.length / itemWordCount + matched.length / remaining.size;
      if (!best || score > best.score) best = { item, matched, score };
    }
    if (!best || best.score < 0.45) break;
    chosen.push(best.item);
    used.add(best.item.id);
    for (const token of best.matched) remaining.delete(token);
  }

  return chosen;
}

export function matchSpokenOrder(
  transcript: string,
  items: MenuItem[],
  restaurants: Restaurant[] = BAZE_RESTAURANTS,
): SpokenOrderMatch {
  const heard = transcript.trim();
  const available = items.filter((item) => item.available);
  const mentioned = restaurants.find((restaurant) => restaurantMentioned(heard, restaurant)) ?? null;
  const pool = mentioned
    ? available.filter((item) => item.restaurantId === mentioned.id)
    : available;
  const query = wordsOf(heard, true);
  let chosen = pickLines(query, pool);
  if (!chosen.length && mentioned) chosen = pickLines(query, available);

  const lines = chosen.map((item) => ({
    item,
    restaurant:
      restaurants.find((restaurant) => restaurant.id === item.restaurantId) ??
      mentioned ??
      restaurants[0],
  }));

  return {
    heard,
    lines,
    total: lines.reduce((sum, line) => sum + line.item.price, 0),
  };
}

function voiceErrorCopy(code: string) {
  if (code === "not-allowed" || code === "service-not-allowed") {
    return "Microphone permission is blocked. Type the phrase instead.";
  }
  if (code === "audio-capture") return "No microphone was found. Type the phrase instead.";
  if (code === "no-speech") return "No speech was heard. Try again, or type the phrase.";
  return "Voice input stopped. You can type the phrase instead.";
}

export function useVoiceDictation() {
  const [supported, setSupported] = useState(false);
  const [probed, setProbed] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);

  useEffect(() => {
    setSupported(Boolean(recognitionCtor()));
    setProbed(true);
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    if (!recognitionRef.current) {
      setListening(false);
      return;
    }
    recognitionRef.current.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setSupported(false);
      setError("This browser has no speech recognition. Type the phrase instead.");
      return;
    }

    const previous = recognitionRef.current;
    const recognition = new Ctor();
    recognition.lang = "en-NG";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      let finalText = "";
      let interimText = "";
      for (let index = 0; index < event.results.length; index += 1) {
        const chunk = event.results[index][0]?.transcript ?? "";
        if (event.results[index].isFinal) finalText += chunk;
        else interimText += chunk;
      }
      setTranscript(finalText);
      setInterim(interimText);
    };
    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      if (event.error === "aborted") return;
      setError(voiceErrorCopy(event.error ?? "unknown"));
      setListening(false);
    };
    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      setListening(false);
    };
    recognitionRef.current = recognition;
    previous?.abort();
    setTranscript("");
    setInterim("");
    setError(null);

    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("Voice input could not start. Type the phrase instead.");
      setListening(false);
    }
  }, []);

  const reset = useCallback(() => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setTranscript("");
    setInterim("");
    setError(null);
  }, []);

  return {
    probed,
    supported,
    listening,
    transcript,
    interim,
    liveText: `${transcript} ${interim}`.trim(),
    error,
    start,
    stop,
    reset,
    setTranscript,
  };
}

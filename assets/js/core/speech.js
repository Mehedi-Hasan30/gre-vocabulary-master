/**
 * Browser speech synthesis wrapper.
 *
 * Speech synthesis is a browser feature, not a guaranteed one. Every function
 * degrades quietly: callers get `false` when speech is unavailable and can show
 * a short explanatory message.
 */

let cachedVoices = [];
let voicesBound = false;

export function speechSupported() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance === "function"
  );
}

function refreshVoices() {
  if (!speechSupported()) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

export function getVoices() {
  if (!speechSupported()) return [];
  if (!cachedVoices.length) refreshVoices();
  if (!voicesBound) {
    voicesBound = true;
    window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
  }
  return cachedVoices;
}

function pickEnglishVoice() {
  const voices = getVoices();
  if (!voices.length) return null;
  const english = voices.filter((voice) =>
    /^en([-_]|$)/i.test(voice.lang || "")
  );
  if (!english.length) return null;

  const preferredNames = [
    "Google UK English Female",
    "Google US English",
    "Microsoft Libby",
    "Microsoft Sonia",
    "Microsoft Aria",
    "Samantha",
    "Daniel",
    "Serena",
  ];
  for (const name of preferredNames) {
    const match = english.find((voice) =>
      voice.name.toLowerCase().includes(name.toLowerCase())
    );
    if (match) return match;
  }
  return (
    english.find((voice) => /en-GB/i.test(voice.lang)) ||
    english.find((voice) => /en-US/i.test(voice.lang)) ||
    english[0]
  );
}

/**
 * Speak a word or sentence.
 * @param {string} text
 * @param {{rate?:number, onStart?:Function, onEnd?:Function}} options
 * @returns {boolean} true when speech was started
 */
export function speak(text, options = {}) {
  if (!speechSupported() || !String(text || "").trim()) {
    options.onEnd?.(false);
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(String(text));
    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "en-US";
    utterance.rate = Math.min(1.4, Math.max(0.5, options.rate || 0.9));
    utterance.pitch = 1;
    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.(true);
    utterance.onerror = () => options.onEnd?.(false);
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onEnd?.(false);
    return false;
  }
}

export function stopSpeaking() {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

export function speechStatusMessage() {
  if (!speechSupported()) {
    return "This browser does not support speech. You can still use the IPA transcription.";
  }
  if (!getVoices().length) {
    return "No speech voice is installed on this device. Try a browser with English voices, or use the IPA transcription.";
  }
  return "";
}

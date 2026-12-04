import { DialectVariant, LanguageCode } from "./types";

/**
 * Plays a gentle two-tone Web Audio notification chime before speaking regional
 * instructions so low-literacy workers get clear audio cues without external MP3 assets.
 */
export function playAudioPromptChime(): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.08, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.19);
    });
  } catch {
    // Ignore audio context autoplay errors
  }
}

export function buildDialectJobVoiceScript(params: {
  lang: LanguageCode;
  dialect: DialectVariant;
  title: string;
  msmeName: string;
  dailyWageInr: number;
  durationDays: number;
  distanceKm: number;
}): string {
  const { lang, dialect, title, msmeName, dailyWageInr, durationDays, distanceKm } = params;
  if (lang === "bn") {
    return `নমস্কার! KarmaReturns বার্তা। ${msmeName}-এ ${title} কাজের সুযোগ আছে। দূরত্ব ${distanceKm} কিলোমিটার। ${durationDays} দিনের কাজ, দৈনিক মজুরি ${dailyWageInr} টাকা। গ্রহণ করতে কমলা বোতাম চাপুন।`;
  }
  if (lang === "hi") {
    if (dialect === "maithili_bhojpuri") {
      return `प्रणाम! रउआ/अहाँ खातिर ${msmeName} में ${title} के काम बा। दूरी ${distanceKm} किलोमीटर बा। ${durationDays} दिन के काम आ रोज ${dailyWageInr} रुपया मजदूरी मिलत। स्वीकार करे खातिर केसरिया बटन दबाईं।`;
    }
    if (dialect === "nagpuri_santali") {
      return `जोहार! KarmaReturns सूचना: ${msmeName} में ${title} कर काम आहि। दूरी ${distanceKm} किलोमीटर। ${durationDays} दिन कर काम, रोज ${dailyWageInr} रुपया मजदूरी। मंजूर करे ले बटन दबावा।`;
    }
    return `नमस्ते! KarmaReturns सूचना: ${msmeName} में ${title} का काम उपलब्ध है। दूरी ${distanceKm} किलोमीटर। अवधि ${durationDays} दिन, दैनिक मजदूरी ${dailyWageInr} रुपये। स्वीकार करने के लिए केसरिया बटन दबाएं।`;
  }
  return `Hello! KarmaReturns local job alert: ${title} at ${msmeName}, ${distanceKm} kilometers away. ${durationDays} days at ${dailyWageInr} rupees per day. Tap accept to confirm.`;
}

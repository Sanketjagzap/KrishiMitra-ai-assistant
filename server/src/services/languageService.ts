import { LanguageCode, LanguagePreference } from '../types/index.js';

const MARATHI_SPECIFIC_CHARS = /[ळऱॲऑ]/;
const DEVANAGARI_RANGE = /[\u0900-\u097F]/;

const MARATHI_WORDS = [
  'माझ्या',
  'कांद्याच्या',
  'कांदा',
  'पिकाची',
  'पीक',
  'पाने',
  'पिवळी',
  'पडत',
  'आहेत',
  'आहे',
  'काय',
  'करावे',
  'उपाय',
  'गहू',
  'कापूस',
  'टोमॅटो',
  'पाऊस',
  'शेतात',
  'खत',
  'कसे',
  'होते',
  'नाही',
  'सांगा',
  'कृपया',
  'फुलकिडे',
];

const HINDI_WORDS = [
  'मेरी',
  'मेरे',
  'प्याज',
  'गेहूं',
  'गेहूँ',
  'फसल',
  'की',
  'में',
  'कौन',
  'सा',
  'खाद',
  'इस्तेमाल',
  'करना',
  'चाहिए',
  'क्या',
  'करें',
  'पत्ते',
  'पत्तियां',
  'पीले',
  'पीली',
  'रोग',
  'है',
  'हैं',
  'नहीं',
  'बताएं',
  'कैसे',
  'कपास',
  'टमाटर',
];

export function detectLanguage(text: string): LanguageCode {
  const trimmed = text.trim();
  if (!trimmed) return 'en';

  if (!DEVANAGARI_RANGE.test(trimmed)) {
    return 'en';
  }

  // Distinct Marathi Devanagari characters strongly indicate Marathi
  if (MARATHI_SPECIFIC_CHARS.test(trimmed)) {
    return 'mr';
  }

  let mrScore = 0;
  let hiScore = 0;

  for (const w of MARATHI_WORDS) {
    if (trimmed.includes(w)) mrScore += 2;
  }
  for (const w of HINDI_WORDS) {
    if (trimmed.includes(w)) hiScore += 2;
  }

  if (mrScore > hiScore) return 'mr';
  if (hiScore > mrScore) return 'hi';

  // Default Devanagari text without distinguishing markers to Hindi
  return 'hi';
}

export function resolveResponseLanguage(
  message: string,
  preference: LanguagePreference
): { detectedLanguage: LanguageCode; responseLanguage: LanguageCode } {
  const detectedLanguage = detectLanguage(message);
  if (preference === 'auto') {
    return { detectedLanguage, responseLanguage: detectedLanguage };
  }
  return { detectedLanguage, responseLanguage: preference };
}

export function languageLabel(code: LanguageCode): string {
  switch (code) {
    case 'hi':
      return 'Hindi (हिंदी)';
    case 'mr':
      return 'Marathi (मराठी)';
    default:
      return 'English';
  }
}

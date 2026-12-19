import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

export function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, '\\$&');
}

export function likeParam(term: string): string {
  return `%${escapeLike(term.trim())}%`;
}

/**
 * Cross-lingual crop name aliases so queries in Hindi or Marathi also locate
 * English records and vice versa, without mutating stored database records.
 */
const CROP_ALIAS_GROUPS: string[][] = [
  ['onion', 'प्याज', 'कांदा', 'kanda', 'pyaj', 'pyaz'],
  ['wheat', 'गेहूं', 'गेहूँ', 'गहू', 'gehu', 'gehun', 'gahu'],
  ['soybean', 'soya', 'सोयाबीन', 'soyabean'],
  ['tomato', 'टमाटर', 'टोमॅटो', 'tamatar'],
  ['cotton', 'कपास', 'कापूस', 'kapas', 'kapus'],
  ['rice', 'paddy', 'धान', 'चावल', 'भात', 'तांदूळ', 'dhan', 'bhat'],
  ['sugarcane', 'cane', 'गन्ना', 'ऊस', 'ganna', 'oos', 'us'],
  ['potato', 'आलू', 'बटाटा', 'aloo', 'batata'],
  ['maize', 'corn', 'मक्का', 'मका', 'makka', 'maka'],
  ['grapes', 'grape', 'अंगूर', 'द्राक्ष', 'angur', 'draksha'],
  ['groundnut', 'peanut', 'मूंगफली', 'भुईमूग', 'moongfali', 'bhuimug'],
  ['chickpea', 'gram', 'चना', 'हरभरा', 'chana', 'harbhara'],
  ['banana', 'केला', 'केळी', 'kela', 'keli'],
];

const SYMPTOM_ALIAS_GROUPS: string[][] = [
  ['yellow', 'yellowing', 'पीला', 'पीली', 'पीलापन', 'पिवळ', 'पिवळी', 'पिवळा', 'पिवळेपणा', 'pivli', 'pili'],
  ['blight', 'spot', 'blotch', 'करपा', 'झुलसा', 'धब्बे', 'ठिपके'],
  ['curl', 'curling', 'आकस', 'मुड़', 'मुरगळ'],
  ['rot', 'कुज', 'सड़', 'गलन'],
  ['rust', 'रतुआ', 'तांबेरा'],
  ['fertilizer', 'खाद', 'खत', 'उर्वरक', 'nutrient', 'अन्नद्रव्ये', 'पोषण', 'urea', 'यूरिया', 'npk'],
  ['thrips', 'थ्रिप्स', 'फुलकिडे', 'कीट', 'कीटक', 'pest'],
  ['whitefly', 'पांढरी माशी', 'सफेद मक्खी'],
  ['rain', 'पाऊस', 'पावसा', 'बारिश', 'अतिवृष्टी', 'waterlog', 'जलभराव', 'पाणी साच'],
  ['heat', 'गर्मी', 'उष्ण', 'धूप', 'drought', 'दुष्काळ', 'सूखा'],
  ['cold', 'ठंड', 'थंडी', 'पाला', 'frost', 'धुके'],
];

export function expandSearchTerms(rawQuery: string): string[] {
  const cleaned = rawQuery.trim();
  if (!cleaned) return [];

  const lower = cleaned.toLowerCase();
  const terms = new Set<string>([cleaned]);

  for (const group of [...CROP_ALIAS_GROUPS, ...SYMPTOM_ALIAS_GROUPS]) {
    if (group.some((alias) => lower.includes(alias.toLowerCase()))) {
      for (const alias of group) {
        terms.add(alias);
      }
    }
  }

  return Array.from(terms).slice(0, 12);
}

export function buildOrLikeClause(
  columns: string[],
  terms: string[]
): { clause: string; params: string[] } {
  if (terms.length === 0 || columns.length === 0) {
    return { clause: '1 = 1', params: [] };
  }

  const orParts: string[] = [];
  const params: string[] = [];

  for (const term of terms) {
    const pattern = likeParam(term);
    for (const col of columns) {
      orParts.push(`${col} LIKE ? ESCAPE '\\\\'`);
      params.push(pattern);
    }
  }

  return { clause: `(${orParts.join(' OR ')})`, params };
}

export function jsonToolResult(payload: Record<string, unknown>): CallToolResult {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

export function errorToolResult(toolName: string, err: unknown): CallToolResult {
  const message = err instanceof Error ? err.message : 'Unexpected tool execution error';
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            success: false,
            tool: toolName,
            error: message,
          },
          null,
          2
        ),
      },
    ],
  };
}

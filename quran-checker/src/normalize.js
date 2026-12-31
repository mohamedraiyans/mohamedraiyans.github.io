// Normalizes Arabic words for matching recitation against the text.
// The display text keeps full Uthmani marks; matching uses this form, so a
// recognizer that drops or adds harakat (vowel marks) still lines up.

const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g;
const TATWEEL = /\u0640/g;

export function normalizeWord(word) {
  return word
    .replace(HARAKAT, '')
    .replace(TATWEEL, '')
    .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673\u0675]/g, '\u0627') // alef variants -> ا
    .replace(/\u0649/g, '\u064A') // alef maqsura ى -> ي
    .replace(/\u0629/g, '\u0647') // ta marbuta ة -> ه
    .replace(/\u0624/g, '\u0648') // ؤ -> و
    .replace(/\u0626/g, '\u064A') // ئ -> ي
    .trim();
}

// Words with no letters after normalization (pause or stop marks) are not
// spoken, so the matcher should skip them.
export function isSpokenWord(normalized) {
  return normalized.length > 0;
}

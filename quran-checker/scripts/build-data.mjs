// Builds data/quran.json from the quran-json package (CC-BY-4.0).
// Usage: node scripts/build-data.mjs <path-to-quran-json-dist/quran.json>
//
// Output shape:
//   meta      – source, license, counts
//   juzStarts – [surah, ayah] where each of the 30 juz begins
//   surahs    – 114 entries (number, name, transliteration, type, ayahCount)
//   verses    – 6236 entries in order: { s, a, j, text, words[] }

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: node scripts/build-data.mjs <quran.json>');
  process.exit(1);
}

// Standard Hafs mushaf juz boundaries: juz n begins at JUZ_STARTS[n-1].
const JUZ_STARTS = [
  [1, 1], [2, 142], [2, 253], [3, 92], [4, 24], [4, 148], [5, 82], [6, 111],
  [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75],
  [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32],
  [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

const src = JSON.parse(readFileSync(inputPath, 'utf8'));
if (!Array.isArray(src) || src.length !== 114) {
  throw new Error('Expected an array of 114 surahs');
}

// Split on whitespace; keep the Uthmani-marked form for display.
const splitWords = (text) => text.trim().split(/\s+/).filter(Boolean);

const juzFor = (s, a) => {
  let juz = 1;
  JUZ_STARTS.forEach(([js, ja], i) => {
    if (s > js || (s === js && a >= ja)) juz = i + 1;
  });
  return juz;
};

const surahs = [];
const verses = [];

for (const surah of src) {
  surahs.push({
    number: surah.id,
    name: surah.name,
    transliteration: surah.transliteration,
    type: surah.type,
    ayahCount: surah.verses.length,
  });
  for (const v of surah.verses) {
    const text = v.text.trim();
    if (!text) throw new Error(`Empty verse ${surah.id}:${v.id}`);
    verses.push({
      s: surah.id,
      a: v.id,
      j: juzFor(surah.id, v.id),
      text,
      words: splitWords(text),
    });
  }
}

const out = {
  meta: {
    source: 'quran-json 3.1.2 (Uthmani text from quranenc.com, via npm)',
    license: 'CC-BY-4.0',
    attribution: 'Quran text: The Noble Qur\'an Encyclopedia (quranenc.com), packaged by Risan Bagja Pradana (quran-json)',
    surahCount: surahs.length,
    verseCount: verses.length,
    wordCount: verses.reduce((n, v) => n + v.words.length, 0),
  },
  juzStarts: JUZ_STARTS,
  surahs,
  verses,
};

if (out.meta.verseCount !== 6236) {
  throw new Error(`Expected 6236 verses, got ${out.meta.verseCount}`);
}

const dest = join(here, '..', 'data', 'quran.json');
writeFileSync(dest, JSON.stringify(out));
console.log(`Wrote ${dest}: ${out.meta.surahCount} surahs, ${out.meta.verseCount} verses, ${out.meta.wordCount} words`);

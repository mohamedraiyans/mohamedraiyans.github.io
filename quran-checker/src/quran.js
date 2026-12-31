// Read-only access to the Quran dataset in data/quran.json.
// Works in Node and in the browser (ES modules, no dependencies).

import { normalizeWord, isSpokenWord } from './normalize.js';

export function createQuran(data) {
  const { verses, surahs, juzStarts, meta } = data;

  // Index: "s:a" -> position in verses[] (global ayah number, 0-based).
  const index = new Map();
  verses.forEach((v, i) => index.set(`${v.s}:${v.a}`, i));

  const get = (s, a) => {
    const i = index.get(`${s}:${a}`);
    return i === undefined ? null : verses[i];
  };

  const surah = (n) => {
    const info = surahs.find((x) => x.number === n);
    if (!info) return null;
    return { ...info, verses: verses.filter((v) => v.s === n) };
  };

  const juz = (n) => verses.filter((v) => v.j === n);

  // Verses from (s1:a1) to (s2:a2), inclusive, in Quran order.
  const range = (s1, a1, s2, a2) => {
    const i = index.get(`${s1}:${a1}`);
    const j = index.get(`${s2}:${a2}`);
    if (i === undefined || j === undefined || j < i) return [];
    return verses.slice(i, j + 1);
  };

  const next = (s, a) => {
    const i = index.get(`${s}:${a}`);
    return i === undefined || i + 1 >= verses.length ? null : verses[i + 1];
  };

  const prev = (s, a) => {
    const i = index.get(`${s}:${a}`);
    return i === undefined || i === 0 ? null : verses[i - 1];
  };

  // Words of a verse as { text, norm }, skipping marks that aren't spoken.
  const matchWords = (verse) =>
    verse.words
      .map((t) => ({ text: t, norm: normalizeWord(t) }))
      .filter((w) => isSpokenWord(w.norm));

  return {
    meta,
    surahs,
    juzStarts,
    verses,
    total: verses.length,
    get,
    surah,
    juz,
    range,
    next,
    prev,
    matchWords,
  };
}

// Convenience loader for Node: reads data/quran.json next to this folder.
export async function loadQuranNode() {
  const { readFile } = await import('node:fs/promises');
  const { fileURLToPath } = await import('node:url');
  const path = fileURLToPath(new URL('../data/quran.json', import.meta.url));
  return createQuran(JSON.parse(await readFile(path, 'utf8')));
}

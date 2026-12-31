import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadQuranNode } from '../src/quran.js';
import { normalizeWord } from '../src/normalize.js';

const quran = await loadQuranNode();

test('counts match the standard Quran', () => {
  assert.equal(quran.surahs.length, 114);
  assert.equal(quran.total, 6236);
  assert.equal(quran.meta.verseCount, 6236);
  assert.equal(quran.juzStarts.length, 30);
});

test('every surah has the stated number of ayahs, in order', () => {
  for (const info of quran.surahs) {
    const s = quran.surah(info.number);
    assert.equal(s.verses.length, info.ayahCount, `surah ${info.number}`);
    s.verses.forEach((v, idx) => assert.equal(v.a, idx + 1));
  }
});

test('known per-surah counts', () => {
  assert.equal(quran.surah(1).verses.length, 7);
  assert.equal(quran.surah(2).verses.length, 286);
  assert.equal(quran.surah(112).verses.length, 4);
  assert.equal(quran.surah(114).verses.length, 6);
});

test('Al-Ikhlas 112:1 text (compared in normalized form)', () => {
  const words = quran.matchWords(quran.get(112, 1)).map((w) => w.norm);
  assert.deepEqual(words, ['قل', 'هو', 'الله', 'احد']);
});

test('juz numbers: each of 30 juz is non-empty and juz 1 starts at 1:1', () => {
  assert.equal(quran.get(1, 1).j, 1);
  assert.equal(quran.get(2, 141).j, 1);
  assert.equal(quran.get(2, 142).j, 2);
  assert.equal(quran.get(114, 6).j, 30);
  for (let n = 1; n <= 30; n++) {
    assert.ok(quran.juz(n).length > 0, `juz ${n}`);
  }
  const total = Array.from({ length: 30 }, (_, i) => quran.juz(i + 1).length)
    .reduce((a, b) => a + b, 0);
  assert.equal(total, 6236);
});

test('range returns inclusive, ordered verses across surah boundaries', () => {
  const r = quran.range(112, 3, 113, 2);
  assert.deepEqual(r.map((v) => `${v.s}:${v.a}`), ['112:3', '112:4', '113:1', '113:2']);
  assert.deepEqual(quran.range(2, 5, 2, 1), []);
});

test('next and prev walk across surahs and stop at the ends', () => {
  assert.equal(quran.next(1, 7).s, 2);
  assert.equal(quran.next(1, 7).a, 1);
  assert.equal(quran.prev(2, 1).s, 1);
  assert.equal(quran.prev(2, 1).a, 7);
  assert.equal(quran.next(114, 6), null);
  assert.equal(quran.prev(1, 1), null);
});

test('matchWords drops marks that are not spoken and normalizes', () => {
  for (const v of quran.verses) {
    for (const w of quran.matchWords(v)) {
      assert.ok(w.norm.length > 0);
      assert.ok(!/[\u064B-\u065F]/.test(w.norm), 'harakat removed');
    }
  }
  const ikhlas = quran.matchWords(quran.get(112, 1)).map((w) => w.norm);
  assert.deepEqual(ikhlas, ['قل', 'هو', 'الله', 'احد']);
});

test('normalization makes recitation variants match the text', () => {
  // Recognizer output without vowels, with plain alef, or with alef maqsura
  assert.equal(normalizeWord('قُلۡ'), normalizeWord('قل'));
  assert.equal(normalizeWord('ٱللَّهُ'), normalizeWord('الله'));
  assert.equal(normalizeWord('ٱلدُّنۡيَا'), normalizeWord('الدنيا'));
  assert.equal(normalizeWord('عَلَىٰ'), normalizeWord('علي'));
});

test('bad lookups return null, not a crash', () => {
  assert.equal(quran.get(0, 1), null);
  assert.equal(quran.get(1, 8), null);
  assert.equal(quran.surah(115), null);
});

# Quran Checker

Recitation checker for memorization. This folder is the **data layer**: the full Quran (114 surahs, 6,236 verses, 30 juz) with navigation helpers. Speech recognition and the checking logic come next.

## Layout

- `data/quran.json`: generated dataset (Uthmani text with diacritics, 77,429 words)
- `scripts/build-data.mjs`: builds the dataset from the `quran-json` package
- `src/quran.js`: read-only API (`get`, `surah`, `juz`, `range`, `next`, `prev`, `matchWords`)
- `src/normalize.js`: Arabic normalization for matching (removes harakat, unifies alef forms)
- `test/quran.test.mjs`: checks counts, juz boundaries, navigation, and normalization

## Usage

```js
import { loadQuranNode } from './src/quran.js';
const quran = await loadQuranNode();
quran.get(112, 1);            // Al-Ikhlas verse 1
quran.range(112, 1, 112, 4);  // all of Al-Ikhlas
quran.matchWords(quran.get(112, 1)).map(w => w.norm); // words for matching
```

In the browser, import `createQuran` from `src/quran.js` and pass it the parsed JSON.

## Rebuilding the data

```
npm pack quran-json@3.1.2        # or download the tarball
node scripts/build-data.mjs <path>/dist/quran.json
npm test
```

## Sources and license

- Text: `quran-json` 3.1.2 (CC-BY-4.0). The Uthmani text comes from The Noble Qur'an Encyclopedia (quranenc.com). Keep the attribution when the text is published.
- Juz boundaries: the standard Hafs mushaf divisions, hardcoded in `scripts/build-data.mjs`.
- Audio (not yet added): the per-verse reciter audio source (for example everyayah.com) is not verified yet, and its license needs checking before publishing.

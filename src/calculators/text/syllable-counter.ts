import { defineCalculator } from '../../lib/types';
import { bar, charts, str } from '../../lib/helpers/text';

/** Heuristic: vowel groups [aeiouy]+, minus a trailing silent e (not "le"), at least 1. */
function syllables(word: string): number {
  const groups = word.match(/[aeiouy]+/g)?.length ?? 0;
  let n = groups;
  if (n > 1 && word.endsWith('e') && !/[^aeiouy]le$/.test(word)) n--;
  return Math.max(1, n);
}

export default defineCalculator({
  slug: 'syllable-counter',
  title: 'Syllable Counter',
  seoTitle: 'Syllable Counter: Count Syllables in Words',
  metaDescription: 'Count the syllables in any word or text, with a syllable count for every word. Handy for haiku and poetry. A heuristic for English, so check unusual words.',
  category: 'text',
  description: 'Count syllables in a word or passage, with a per-word breakdown. An English heuristic, so unusual words may be off by one.',
  keywords: ['syllable counter', 'count syllables', 'how many syllables in a word', 'haiku syllable counter', 'syllable calculator'],
  updated: '2026-12-11',
  layout: 'wide',
  inputs: [
    { id: 'text', label: 'Text', type: 'textarea', rows: 4, default: 'The quick brown fox jumps over the lazy dog', info: 'A word, a line of verse or a whole passage. Digits and punctuation are ignored.' },
  ],
  outputs: [
    { id: 'total', label: 'Syllables', format: 'integer', primary: true, info: 'Sum of the syllable counts of every word. Heuristic estimate.' },
    { id: 'words', label: 'Words', format: 'integer', info: 'Words made of letters a to z (accents folded to the base letter).' },
    { id: 'avg', label: 'Syllables per word', format: 'number', precision: 2, info: 'Total syllables ÷ words.' },
    { id: 'perWord', label: 'Per word', format: 'code', info: 'Estimated syllables for each word, in order. Shows the first 200 words.' },
  ],
  compute: (v) => {
    const raw = str(v.text);
    if (!raw.trim()) return { total: null };
    const t = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, '');
    const ws = t.match(/[a-z]+/g) ?? [];
    if (ws.length === 0) return { total: null, error: 'No words found. Add some letters a to z.' };
    const counts = ws.map(syllables);
    const total = counts.reduce((a, b) => a + b, 0);
    const buckets = [0, 0, 0, 0];
    for (const c of counts) buckets[Math.min(c, 4) - 1]++;
    const shown = ws.slice(0, 200).map((w, i) => `${w}: ${counts[i]}`);
    if (ws.length > 200) shown.push(`… and ${ws.length - 200} more words`);
    return {
      total,
      words: ws.length,
      avg: total / ws.length,
      perWord: shown.join('\n'),
      tone: 'good',
      badge: `${total} syllable${total === 1 ? '' : 's'} in ${ws.length} word${ws.length === 1 ? '' : 's'}`,
      chart: charts(bar('Words by syllable count', ['1', '2', '3', '4 or more'], buckets, { name: 'Words' })),
      steps: [`Words = ${ws.length}`, `Syllables = ${counts.slice(0, 12).join(' + ')}${counts.length > 12 ? ' + …' : ''} = ${total}`, `Per word = ${total} ÷ ${ws.length} = ${(total / ws.length).toFixed(2)}`],
      note: 'This is a heuristic. It counts groups of vowels and drops a silent final e, so words like "area", "poem" or "business" can be off by one. Check them by ear for exact poetry counts.',
    };
  },
  content: {
    formula: [
      'Syllables in a word = number of vowel groups (a, e, i, o, u, y), minus 1 for a silent final e (but not "le"), and at least 1',
      'Total = sum over all words',
    ],
    body: [
      'A syllable is a beat of sound, usually built around a vowel. The counter finds each run of vowels in a word, such as the "ou" in "house" or the "a" and "o" in "radio", and counts one syllable per run. A final e that is usually silent, as in "make", is not counted, but an ending such as "table" keeps its e because "le" forms its own syllable.',
      'It then adds the words up and lists the count for each one. It is a rule-of-thumb estimate for English, not a dictionary, so irregular words can be off by one. For haiku and song lyrics, use the per-word list to spot the words worth checking by ear.',
      'Everything runs in your browser and nothing is uploaded. See also the word counter and readability calculators.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['"The quick brown fox jumps over the lazy dog" has 9 words. "over" (o, e) and "lazy" (a, y) have 2 syllables each and the other seven have 1, so the total is 7 + 4 = 11. "calculator" has the vowel groups a, u, a and o, so 4.'],
      },
    ],
    faq: [
      { q: 'How many syllables are in "The quick brown fox jumps over the lazy dog"?', a: '11. It has 9 words, and only "over" and "lazy" have 2 syllables.' },
      { q: 'How many syllables are in calculator?', a: '4, from the vowel groups a, u, a and o.' },
      { q: 'How accurate is it?', a: 'Good for most everyday English words, but it is a heuristic. Words like "area", "poem" and "business" can be off by one.' },
      { q: 'Does it handle a silent e?', a: 'Yes. A final e is not counted when the word has another vowel group, so "make" is 1, but a final "le" after a consonant is kept, so "table" is 2.' },
    ],
    sources: [
      { label: 'Syllable (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Syllable' },
      { label: 'Flesch–Kincaid readability tests, which count syllables (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Flesch%E2%80%93Kincaid_readability_tests' },
    ],
  },
  related: ['word-counter', 'flesch-reading-ease', 'vowel-consonant-counter'],
  examples: [
    // the1 quick1 brown1 fox1 jumps1 over2 the1 lazy2 dog1 = 11 over 9 words
    { values: { text: 'The quick brown fox jumps over the lazy dog' }, expect: { total: 11, words: 9, avg: 1.2222 }, tolerance: 1e-3 },
    // calculator: a,u,a,o = 4
    { values: { text: 'calculator' }, expect: { total: 4, words: 1, avg: 4 }, tolerance: 1e-6 },
    // make: a,e -> 2-1 = 1; table: a,e kept (le) = 2; happy: a,y = 2 -> 5
    { values: { text: 'make table happy' }, expect: { total: 5, words: 3 }, tolerance: 1e-6 },
  ],
});

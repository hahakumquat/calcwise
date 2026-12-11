import { defineCalculator } from '../../lib/types';
import { charts, str } from '../../lib/helpers/text';

function tokens(s: string, mode: string): Set<string> {
  const t = s.toLowerCase();
  if (mode === 'chars') return new Set([...t].filter((c) => /[\p{L}\p{N}]/u.test(c)));
  return new Set(t.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []);
}

export default defineCalculator({
  slug: 'jaccard-similarity',
  title: 'Jaccard Similarity Calculator',
  category: 'text',
  description: 'Compare two texts with the Jaccard index: shared unique words (or characters) divided by all unique words. See the overlap, union and similarity percentage.',
  keywords: ['jaccard similarity calculator', 'jaccard index text', 'compare two texts similarity', 'jaccard distance', 'set overlap calculator'],
  updated: '2026-12-11',
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Text A', type: 'textarea', rows: 3, default: 'the cat sat on the mat', info: 'The first text. Up to 20,000 characters.' },
    { id: 'b', label: 'Text B', type: 'textarea', rows: 3, default: 'the cat ate the rat', info: 'The second text. Up to 20,000 characters.' },
    {
      id: 'mode', label: 'Compare by', type: 'select', segmented: true, default: 'words',
      options: [{ value: 'words', label: 'Words' }, { value: 'chars', label: 'Characters' }],
      info: 'Words: each unique word is an item. Characters: each unique letter or digit is an item. Case is ignored and punctuation is dropped.',
    },
  ],
  outputs: [
    { id: 'jaccard', label: 'Jaccard similarity', format: 'percent', precision: 2, primary: true, info: 'Shared unique items ÷ all unique items. 0% means nothing in common, 100% means identical sets.' },
    { id: 'shared', label: 'Shared items', format: 'integer', info: 'Unique items found in both texts.' },
    { id: 'union', label: 'Items in either text', format: 'integer', info: 'Unique items in A or B (the union).' },
    { id: 'countA', label: 'Unique items in A', format: 'integer', info: 'Distinct items in text A.' },
    { id: 'countB', label: 'Unique items in B', format: 'integer', info: 'Distinct items in text B.' },
    { id: 'distance', label: 'Jaccard distance', format: 'percent', precision: 2, info: '1 minus the similarity.' },
    { id: 'common', label: 'Shared list', format: 'text', info: 'The items both texts contain.' },
  ],
  compute: (v) => {
    const ra = str(v.a), rb = str(v.b);
    const mode = str(v.mode) === 'chars' ? 'chars' : 'words';
    if (!ra.trim() && !rb.trim()) return { jaccard: null, note: 'Enter two texts to compare.' };
    if (ra.length > 20000 || rb.length > 20000) return { jaccard: null, error: 'Use at most 20,000 characters in each box.' };
    const A = tokens(ra, mode), B = tokens(rb, mode);
    const inter = [...A].filter((x) => B.has(x));
    const union = new Set([...A, ...B]).size;
    if (union === 0) return { jaccard: null, error: `Neither text contains any ${mode === 'chars' ? 'letters or digits' : 'words'}.` };
    const j = inter.length / union;
    const unit = mode === 'chars' ? 'character' : 'word';
    const onlyA = A.size - inter.length, onlyB = B.size - inter.length;
    return {
      jaccard: j,
      shared: inter.length,
      union,
      countA: A.size,
      countB: B.size,
      distance: 1 - j,
      common: inter.length ? inter.join(', ') : 'None',
      tone: j >= 0.7 ? 'good' : j >= 0.3 ? 'ok' : 'warn',
      badge: `${(j * 100).toFixed(1)}% similar`,
      note: `${inter.length} shared unique ${unit}${inter.length === 1 ? '' : 's'} out of ${union} in total.`,
      chart: charts({
        type: 'donut',
        title: `Unique ${unit}s: shared and not shared`,
        slices: [{ label: 'Only in A', value: onlyA }, { label: 'Shared', value: inter.length }, { label: 'Only in B', value: onlyB }],
        format: { format: 'integer' },
        centerLabel: 'similar',
        centerValue: `${(j * 100).toFixed(0)}%`,
      }),
      steps: [
        `A has ${A.size} unique ${unit}${A.size === 1 ? '' : 's'}; B has ${B.size}.`,
        `Shared (A ∩ B) = ${inter.length}; all (A ∪ B) = ${A.size} + ${B.size} − ${inter.length} = ${union}`,
        `J = ${inter.length} ÷ ${union} = ${(j * 100).toFixed(2)}%`,
      ],
    };
  },
  content: {
    formula: ['J(A, B) = |A ∩ B| ÷ |A ∪ B|', '|A ∪ B| = |A| + |B| − |A ∩ B|', 'Jaccard distance = 1 − J'],
    body: [
      'The Jaccard index compares two sets by the share they have in common. Turn each text into the set of its unique words (or characters), count the items in both, and divide by the count of items in either. The result runs from 0 for nothing shared to 1 for identical sets.',
      'It ignores word order and how often a word repeats, so "the cat sat on the mat" has 5 unique words, not 6. That makes it a quick measure for near-duplicate text, tag lists and search results, but not for meaning: two texts can share many words and say opposite things.',
      'Case is ignored and punctuation is dropped. Edit distance and Hamming distance measure a different thing, differences in order and position. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Text A, "the cat sat on the mat", has the unique words the, cat, sat, on, mat: 5 words. Text B, "the cat ate the rat", has the, cat, ate, rat: 4 words. They share 2 (the, cat), so the union is 5 + 4 − 2 = 7 and J = 2 ÷ 7 = 0.2857, or 28.57%.',
        ],
      },
    ],
    faq: [
      { q: 'What is the Jaccard similarity of "the cat sat on the mat" and "the cat ate the rat"?', a: '2 ÷ 7 = 28.57%. They share the words the and cat, and 7 unique words appear across both texts.' },
      { q: 'What is the Jaccard distance for that example?', a: '1 − 2/7 = 71.43%.' },
      { q: 'Does word order or repetition matter?', a: 'No. Each text is treated as a set of unique items, so repeats and order are ignored.' },
      { q: 'Is Jaccard similarity the same as plagiarism detection?', a: 'No. It is only a measure of overlap in vocabulary, so a high score is a hint to look closer, not proof of copying.' },
      { q: 'What does comparing by characters do?', a: 'Each unique letter or digit becomes an item instead of each word. That is a rough measure of alphabet overlap, so it mostly gives high scores for long texts in the same language.' },
    ],
    sources: [{ label: 'Wikipedia: Jaccard index', url: 'https://en.wikipedia.org/wiki/Jaccard_index' }],
  },
  related: ['edit-distance', 'hamming-distance', 'anagram-checker', 'text-diff', 'type-token-ratio'],
  examples: [
    // A = {the,cat,sat,on,mat} 5; B = {the,cat,ate,rat} 4; shared 2; union 7; 2/7 = 0.285714286
    { values: { a: 'the cat sat on the mat', b: 'the cat ate the rat', mode: 'words' }, expect: { jaccard: 0.285714286, shared: 2, union: 7, countA: 5, countB: 4, distance: 0.714285714, common: 'the, cat' }, tolerance: 1e-6 },
    // chars: "abc" {a,b,c} vs "bcd" {b,c,d}; shared 2, union 4; 0.5
    { values: { a: 'abc', b: 'bcd', mode: 'chars' }, expect: { jaccard: 0.5, shared: 2, union: 4 }, tolerance: 1e-6 },
  ],
});

import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

/** Classic Wagner-Fischer DP: d[i][j] = min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1] + (a_i != b_j)). */
function levenshtein(a: string[], b: string[]): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

export default defineCalculator({
  slug: 'edit-distance',
  title: 'Edit Distance (Levenshtein) Calculator',
  category: 'text',
  description: 'Find the Levenshtein edit distance between two words: the fewest single-letter inserts, deletes and swaps to turn one into the other, plus a similarity score.',
  keywords: ['levenshtein distance calculator', 'edit distance', 'string distance', 'word similarity', 'fuzzy match', 'string similarity calculator'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Text A', type: 'text', default: 'kitten', info: 'The starting word or phrase. Up to 200 characters.' },
    { id: 'b', label: 'Text B', type: 'text', default: 'sitting', info: 'The word or phrase to turn A into. Up to 200 characters.' },
    { id: 'cs', label: 'Case sensitive', type: 'toggle', default: false, info: 'Off: "Cat" and "cat" count as identical. On: a change of capital letter costs one edit.' },
  ],
  outputs: [
    { id: 'distance', label: 'Edit distance', format: 'integer', primary: true, info: 'The minimum number of single-character insertions, deletions and substitutions needed to turn A into B.' },
    { id: 'similarity', label: 'Similarity', format: 'percent', info: '1 minus the distance divided by the length of the longer text. 100% means identical.' },
    { id: 'lenA', label: 'Length of A', format: 'integer', info: 'Characters in A.' },
    { id: 'lenB', label: 'Length of B', format: 'integer', info: 'Characters in B.' },
  ],
  compute: (v) => {
    const rawA = str(v.a);
    const rawB = str(v.b);
    if (!rawA && !rawB) return { distance: null, note: 'Enter text in at least one box.' };
    const cs = on(v.cs);
    const a = [...(cs ? rawA : rawA.toLowerCase())];
    const b = [...(cs ? rawB : rawB.toLowerCase())];
    if (a.length > 200 || b.length > 200) return { distance: null, error: 'Use at most 200 characters in each box.' };
    const d = levenshtein(a, b);
    const longest = Math.max(a.length, b.length);
    const sim = 1 - d / longest;
    return {
      distance: d,
      similarity: sim,
      lenA: a.length,
      lenB: b.length,
      tone: d === 0 ? 'good' : sim >= 0.7 ? 'good' : sim >= 0.4 ? 'warn' : 'bad',
      badge: d === 0 ? 'Identical' : sim >= 0.7 ? 'Very similar' : sim >= 0.4 ? 'Somewhat similar' : 'Quite different',
      note: d === 0 ? 'The two texts are identical.' : `${d} single-character edit${d === 1 ? '' : 's'} turn A into B.`,
      chart: charts({
        type: 'donut',
        title: 'Share of the longer text that needs no edit',
        slices: [{ label: 'Unchanged', value: longest - Math.min(d, longest) }, { label: 'Edits', value: Math.min(d, longest) }],
        format: { format: 'integer' },
        centerLabel: 'similarity',
        centerValue: `${(sim * 100).toFixed(1)}%`,
      }),
    };
  },
  content: {
    formula: ['d[i][j] = min( d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (aᵢ ≠ bⱼ) )', 'similarity = 1 − distance ÷ max(length A, length B)'],
    body: [
      'The Levenshtein edit distance counts the fewest single-character edits needed to turn one text into another. An edit is an insertion, a deletion or a substitution, and each costs one.',
      'It is computed with a table: cell (i, j) holds the distance between the first i letters of A and the first j letters of B. Each cell is the cheapest of deleting a letter, inserting a letter, or matching or swapping the two current letters. The bottom-right cell is the answer.',
      'The similarity score divides the distance by the length of the longer text and subtracts it from 1, so identical texts score 100% and completely different texts of equal length score 0%. Each box is limited to 200 characters. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'kitten to sitting takes 3 edits: swap k for s (sitten), swap e for i (sittin), then insert g at the end (sitting). The longer word has 7 letters, so similarity is 1 − 3 ÷ 7 = 0.571, or 57.1%.',
          'flaw to lawn is 2 edits: delete the f, then insert n at the end.',
        ],
      },
    ],
    faq: [
      { q: 'What is the edit distance between kitten and sitting?', a: '3. Two substitutions (k to s, e to i) and one insertion (g). Similarity is 1 − 3 ÷ 7 = 57.1%.' },
      { q: 'Does swapping two neighbouring letters count as one edit?', a: 'No. Levenshtein distance has no swap operation, so "ab" to "ba" costs 2 substitutions. That variant is called Damerau-Levenshtein.' },
      { q: 'Does capitalisation matter?', a: 'Not by default. Turn on Case sensitive to count Cat and cat as 1 edit apart.' },
      { q: 'How is similarity worked out?', a: '1 minus the distance divided by the length of the longer text, shown as a percentage.' },
      { q: 'What is the maximum length?', a: '200 characters in each box.' },
    ],
    sources: [
      { label: 'Levenshtein distance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Levenshtein_distance' },
    ],
  },
  related: ['anagram-checker', 'word-frequency', 'palindrome-checker', 'hamming-distance'],
  examples: [
    // kitten -> sitten -> sittin -> sitting = 3; similarity 1 - 3/7 = 0.5714
    { values: { a: 'kitten', b: 'sitting', cs: 'off' }, expect: { distance: 3, similarity: 0.5714, lenA: 6, lenB: 7 }, tolerance: 1e-4 },
    // flaw -> law (delete f) -> lawn (insert n) = 2
    { values: { a: 'flaw', b: 'lawn', cs: 'off' }, expect: { distance: 2 } },
    // case-insensitive: identical
    { values: { a: 'Cat', b: 'cat', cs: 'off' }, expect: { distance: 0, similarity: 1 } },
    // case-sensitive: one substitution, 1 - 1/3
    { values: { a: 'Cat', b: 'cat', cs: 'on' }, expect: { distance: 1 } },
    // empty to abc: 3 insertions
    { values: { a: '', b: 'abc', cs: 'off' }, expect: { distance: 3, similarity: 0 } },
  ],
});

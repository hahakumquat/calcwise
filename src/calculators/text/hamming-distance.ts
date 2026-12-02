import { defineCalculator } from '../../lib/types';
import { charts, on, str } from '../../lib/helpers/text';

export default defineCalculator({
  slug: 'hamming-distance',
  title: 'Hamming Distance Calculator',
  category: 'text',
  description: 'Count the positions where two equal-length strings or binary codes differ. Get the Hamming distance, the mismatch positions and a similarity score.',
  keywords: ['hamming distance calculator', 'hamming distance of two strings', 'binary hamming distance', 'bit difference counter', 'string mismatch count', 'error detection distance'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'a', label: 'Text A', type: 'text', default: 'karolin', info: 'A word, phrase or binary code such as 1011101. Up to 500 characters.' },
    { id: 'b', label: 'Text B', type: 'text', default: 'kathrin', info: 'Must have exactly as many characters as A.' },
    { id: 'cs', label: 'Case sensitive', type: 'toggle', default: false, info: 'Off: "A" and "a" count as the same. On: they differ.' },
  ],
  outputs: [
    { id: 'distance', label: 'Hamming distance', format: 'integer', primary: true, info: 'The number of positions where the two texts have different characters.' },
    { id: 'length', label: 'Length', format: 'integer', info: 'Characters in each text.' },
    { id: 'similarity', label: 'Matching positions', format: 'percent', precision: 2, info: '1 minus distance ÷ length. 100% means identical.' },
    { id: 'positions', label: 'Differing positions (1-based)', format: 'text', info: 'Position numbers, counting from 1 at the left, where the characters differ.' },
  ],
  compute: (v) => {
    const rawA = str(v.a);
    const rawB = str(v.b);
    if (!rawA && !rawB) return { distance: null, note: 'Enter two texts of the same length.' };
    const cs = on(v.cs);
    const a = [...(cs ? rawA : rawA.toLowerCase())];
    const b = [...(cs ? rawB : rawB.toLowerCase())];
    if (a.length > 500 || b.length > 500) return { distance: null, error: 'Use at most 500 characters in each box.' };
    if (a.length !== b.length) return { distance: null, error: `Hamming distance needs equal lengths, but A has ${a.length} character${a.length === 1 ? '' : 's'} and B has ${b.length}. For different lengths, use an edit distance instead.` };
    const diff: number[] = [];
    a.forEach((ch, i) => { if (ch !== b[i]) diff.push(i + 1); });
    const d = diff.length;
    const len = a.length;
    const sim = 1 - d / len;
    return {
      distance: d,
      length: len,
      similarity: sim,
      positions: d === 0 ? 'None' : diff.join(', '),
      tone: d === 0 ? 'good' : sim >= 0.7 ? 'good' : sim >= 0.4 ? 'warn' : 'bad',
      badge: d === 0 ? 'Identical' : `${d} of ${len} differ`,
      note: d === 0 ? 'The two texts are identical.' : `The texts differ at ${d} of ${len} position${len === 1 ? '' : 's'}.`,
      chart: charts({
        type: 'donut',
        title: 'Positions that match and differ',
        slices: [{ label: 'Match', value: len - d }, { label: 'Differ', value: d }],
        format: { format: 'integer' },
        centerLabel: 'differ',
        centerValue: `${d}/${len}`,
      }),
      steps: [
        `Length of each text = ${len}`,
        d === 0 ? 'Every position matches.' : `Positions that differ: ${diff.slice(0, 20).join(', ')}${diff.length > 20 ? ', …' : ''}`,
        `Hamming distance = ${d}; matching share = 1 − ${d} ÷ ${len} = ${(sim * 100).toFixed(2)}%`,
      ],
    };
  },
  content: {
    formula: ['d(a, b) = number of positions i where aᵢ ≠ bᵢ', 'matching share = 1 − d ÷ length'],
    body: [
      'The Hamming distance between two strings of the same length is the number of positions at which the corresponding characters differ. For binary codes it is the number of bits you would have to flip to turn one code into the other.',
      'It is used in error-detecting and error-correcting codes. A code whose words are all at least distance 3 apart can correct any single flipped bit, and one with minimum distance 2 can detect a single flip. It also appears in comparing hashes, DNA sequences of equal length and fixed-width identifiers.',
      'Unlike the Levenshtein edit distance, the Hamming distance only compares position by position and does not allow insertions or deletions, so both texts must be exactly the same length. Characters are compared as whole characters, so an accented letter or emoji counts as one position. Everything runs in your browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '"karolin" and "kathrin" both have 7 letters. Comparing position by position: k=k, a=a, r≠t, o≠h, l≠r, i=i, n=n. They differ at positions 3, 4 and 5, so the Hamming distance is 3 and 4 of 7 positions (57.14%) match.',
        ],
      },
    ],
    faq: [
      { q: 'What is the Hamming distance between karolin and kathrin?', a: '3. They differ at positions 3, 4 and 5 (r/t, o/h, l/r) out of 7 letters.' },
      { q: 'What is the Hamming distance between 1011101 and 1001001?', a: '2. The bits differ at positions 3 and 5, so 5 of 7 positions (71.43%) match.' },
      { q: 'Why do the texts need the same length?', a: 'Hamming distance compares position by position, so with unequal lengths some positions have nothing to compare. For different lengths, use an edit (Levenshtein) distance.' },
      { q: 'How is it used for error correction?', a: 'If every pair of valid code words is at least distance 3 apart, a received word with one flipped bit is still closest to the right code word, so the error can be corrected.' },
      { q: 'Does case matter?', a: 'Only if you turn on Case sensitive. By default "A" and "a" are treated as the same character.' },
    ],
    sources: [
      { label: 'Hamming RW (1950), Error detecting and error correcting codes, Bell System Technical Journal 29(2):147-160' },
      { label: 'Hamming distance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Hamming_distance' },
    ],
  },
  related: ['edit-distance', 'bitwise-calculator', 'anagram-checker', 'text-diff'],
  examples: [
    // karolin vs kathrin: positions 3,4,5 differ -> 3; 1 - 3/7 = 0.571428571
    { values: { a: 'karolin', b: 'kathrin', cs: 'off' }, expect: { distance: 3, length: 7, similarity: 0.571428571, positions: '3, 4, 5' }, tolerance: 1e-6 },
    // 1011101 vs 1001001: positions 3 and 5 -> 2; 1 - 2/7 = 0.714285714
    { values: { a: '1011101', b: '1001001', cs: 'off' }, expect: { distance: 2, length: 7, similarity: 0.714285714, positions: '3, 5' }, tolerance: 1e-6 },
  ],
});

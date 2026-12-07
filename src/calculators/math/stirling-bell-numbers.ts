import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_N = 20;

/** Stirling numbers of the second kind row: S(n, j) for j = 0..n, via S(n, j) = j·S(n-1, j) + S(n-1, j-1). */
function stirlingRow(n: number): number[] {
  let row = [1]; // S(0,0) = 1
  for (let i = 1; i <= n; i++) {
    const next = new Array<number>(i + 1).fill(0);
    for (let j = 1; j <= i; j++) next[j] = j * (row[j] ?? 0) + row[j - 1];
    row = next;
  }
  return row;
}

export default defineCalculator({
  slug: 'stirling-bell-numbers',
  title: 'Stirling and Bell Numbers Calculator',
  category: 'math',
  description: 'Count the ways to split n items into k non-empty groups (Stirling numbers of the second kind) and into any number of groups (Bell numbers), with a chart.',
  keywords: ['stirling numbers of the second kind', 'stirling number calculator', 'bell number calculator', 'ways to partition a set', 'set partitions count', 'S(n,k) calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'Items (n)', type: 'number', default: 5, min: 1, max: MAX_N, step: 1, info: `How many different items to split up. Whole number from 1 to ${MAX_N} (larger results no longer fit exactly in a browser number).` },
    { id: 'k', label: 'Groups (k)', type: 'number', default: 2, min: 1, max: MAX_N, step: 1, info: 'How many non-empty groups to make. Whole number from 1 up to n. Groups are not labelled, so order does not matter.' },
  ],
  outputs: [
    { id: 'stirling', label: 'Stirling number S(n, k)', format: 'integer', primary: true, info: 'The number of ways to split n different items into exactly k non-empty, unlabelled groups.' },
    { id: 'bell', label: 'Bell number B(n)', format: 'integer', info: 'The number of ways to split n items into any number of non-empty groups: S(n, 1) + S(n, 2) + … + S(n, n).' },
    { id: 'share', label: 'S(n, k) as a share of B(n)', format: 'percent', precision: 2, info: 'S(n, k) ÷ B(n): the fraction of all set partitions that have exactly k groups.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    const k = num(v.k);
    if (n === null || k === null) return { stirling: null };
    if (!Number.isInteger(n) || n < 1 || n > MAX_N) return { stirling: null, error: `Items must be a whole number from 1 to ${MAX_N}.` };
    if (!Number.isInteger(k) || k < 1) return { stirling: null, error: 'Groups must be a whole number of at least 1.' };
    if (k > n) return { stirling: null, error: 'You cannot make more non-empty groups than you have items (k must be at most n).' };
    const row = stirlingRow(n);
    const s = row[k];
    const bell = row.reduce((a, b) => a + b, 0);
    const cats = row.slice(1).map((_, i) => String(i + 1));
    return {
      stirling: s,
      bell,
      share: s / bell,
      tone: 'ok',
      badge: `S(${n}, ${k}) = ${s.toLocaleString('en-US')}`,
      note: `${n} different items can be split into ${k} non-empty group${k === 1 ? '' : 's'} in ${s.toLocaleString('en-US')} way${s === 1 ? '' : 's'}, out of ${bell.toLocaleString('en-US')} ways to split them into any number of groups.`,
      chart: {
        type: 'bar',
        title: `S(${n}, j) for each number of groups j (k = ${k} highlighted)`,
        categories: cats,
        series: [{ name: 'Set partitions', values: row.slice(1) }],
        format: { format: 'integer' },
        highlight: k - 1,
      },
      steps: [
        'Recurrence: S(n, j) = j × S(n − 1, j) + S(n − 1, j − 1), with S(0, 0) = 1',
        `Row n = ${n}: ${row.slice(1).map((x) => x.toLocaleString('en-US')).join(', ')}`,
        `S(${n}, ${k}) = ${s.toLocaleString('en-US')}`,
        `Bell B(${n}) = sum of the row = ${bell.toLocaleString('en-US')}`,
      ],
    };
  },
  content: {
    formula: ['S(n, k) = k × S(n − 1, k) + S(n − 1, k − 1)', 'S(n, 1) = S(n, n) = 1', 'B(n) = S(n, 1) + S(n, 2) + … + S(n, n)'],
    body: [
      'A Stirling number of the second kind, written S(n, k), counts the ways to split n different items into exactly k non-empty groups when the groups themselves are not labelled. Splitting {a, b, c} into two groups gives 3 ways: {a}{b, c}, {b}{a, c} and {c}{a, b}, so S(3, 2) = 3.',
      'The recurrence has a simple reading. Take the last item. Either it sits alone in a new group (S(n − 1, k − 1) ways), or it joins one of the k existing groups of the other items (k × S(n − 1, k) ways).',
      'Adding S(n, k) over every k gives the Bell number B(n), the total number of ways to partition a set. Bell numbers run 1, 2, 5, 15, 52, 203, 877, and so on. This calculator builds the table with whole-number arithmetic and stops at n = 20, where B(20) = 51,724,158,235,372 is still exact in a browser.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For n = 5 the row is S(5, 1..5) = 1, 15, 25, 10, 1. For example S(5, 2) = 2 × S(4, 2) + S(4, 1) = 2 × 7 + 1 = 15. The Bell number is 1 + 15 + 25 + 10 + 1 = 52, so exactly 2 groups is 15 ÷ 52 ≈ 28.85% of all ways.',
        ],
      },
    ],
    faq: [
      { q: 'What is S(5, 2)?', a: '15. It equals 2 × S(4, 2) + S(4, 1) = 2 × 7 + 1. Equivalently (2^5 − 2) ÷ 2 = 15.' },
      { q: 'What is the Bell number for 5 items?', a: 'B(5) = 52, the sum of the row 1 + 15 + 25 + 10 + 1.' },
      { q: 'What is S(10, 3)?', a: '9,330. The Bell number B(10) is 115,975, so 3 groups is about 8.05% of all partitions of 10 items.' },
      { q: 'How is this different from combinations?', a: 'Combinations pick items for one chosen group. Stirling numbers split all the items into several unlabelled groups at once, so swapping the groups does not make a new split.' },
      { q: 'Why does it stop at 20 items?', a: 'B(20) = 51,724,158,235,372 is below the largest integer a browser stores exactly, about 9.0 × 10^15. B(23) is already above it.' },
    ],
    sources: [
      { label: 'OEIS A008277: Stirling numbers of the second kind', url: 'https://oeis.org/A008277' },
      { label: 'OEIS A000110: Bell numbers', url: 'https://oeis.org/A000110' },
    ],
  },
  related: ['permutation-combination', 'catalan-number', 'pascals-triangle-row', 'factorial-calculator', 'polygonal-numbers'],
  examples: [
    // n=5: row 1,15,25,10,1 -> S(5,2)=15, B(5)=52, share 15/52 = 0.288461538
    { values: { n: 5, k: 2 }, expect: { stirling: 15, bell: 52, share: 0.288461538 }, tolerance: 1e-6 },
    // S(10,3) = 9330, B(10) = 115975
    { values: { n: 10, k: 3 }, expect: { stirling: 9330, bell: 115975 } },
    // S(20,10) = 5917584964655, B(20) = 51724158235372
    { values: { n: 20, k: 10 }, expect: { stirling: 5917584964655, bell: 51724158235372 } },
  ],
});

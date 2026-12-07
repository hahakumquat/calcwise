import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
const poly = (s: number, n: number) => ((s - 2) * n * n - (s - 4) * n) / 2;
const NAMES: Record<number, string> = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octagonal' };

export default defineCalculator({
  slug: 'polygonal-numbers',
  title: 'Polygonal Numbers Calculator',
  category: 'math',
  description: 'Find the nth polygonal number for any number of sides: triangular, square, pentagonal, hexagonal and more, with a comparison of the first shapes.',
  keywords: ['polygonal numbers calculator', 'triangular number calculator', 'pentagonal number', 'hexagonal number', 'figurate numbers'],
  updated: '2026-12-06',
  inputs: [
    { id: 'n', label: 'Position n', type: 'number', default: 10, min: 1, max: 100000, step: 1, info: 'Which number in the sequence you want: 1st, 2nd, 3rd and so on.' },
    { id: 's', label: 'Number of sides', type: 'select', default: '3', options: [
      { value: '3', label: '3 (triangular)' }, { value: '4', label: '4 (square)' }, { value: '5', label: '5 (pentagonal)' },
      { value: '6', label: '6 (hexagonal)' }, { value: '7', label: '7 (heptagonal)' }, { value: '8', label: '8 (octagonal)' },
      { value: '10', label: '10 (decagonal)' }, { value: '12', label: '12 (dodecagonal)' }, { value: '20', label: '20 (icosagonal)' },
    ], info: 'The shape the dots are arranged into.' },
  ],
  outputs: [
    { id: 'value', label: 'Polygonal number', format: 'integer', primary: true, info: 'P(s, n) = ((s − 2)·n² − (s − 4)·n) ÷ 2.' },
    { id: 'tri', label: 'Triangular at n', format: 'integer', info: 'The triangular number at the same position n, for comparison.' },
    { id: 'sq', label: 'Square at n', format: 'integer', info: 'The square number at the same position n, for comparison.' },
    { id: 'pent', label: 'Pentagonal at n', format: 'integer', info: 'The pentagonal number at the same position n, for comparison.' },
    { id: 'hex', label: 'Hexagonal at n', format: 'integer', info: 'The hexagonal number at the same position n, for comparison.' },
  ],
  compute: (x) => {
    const n = num(x.n);
    const s = Number(x.s);
    if (n === null) return { value: null };
    if (!Number.isInteger(n) || n < 1) return { value: null, error: 'Enter a whole number of 1 or more.' };
    const v = poly(s, n);
    const cats = [3, 4, 5, 6, 7, 8];
    return {
      value: v, tri: poly(3, n), sq: poly(4, n), pent: poly(5, n), hex: poly(6, n),
      chart: {
        type: 'bar' as const,
        title: `Polygonal numbers at n = ${fmt(n)}`,
        categories: cats.map((c) => NAMES[c]),
        format: { format: 'integer' as const },
        highlight: cats.indexOf(s) >= 0 ? cats.indexOf(s) : undefined,
        series: [{ name: 'Value', values: cats.map((c) => poly(c, n)) }],
      },
      steps: [`P(${s}, ${fmt(n)}) = ((${s} − 2)·${fmt(n)}² − (${s} − 4)·${fmt(n)}) ÷ 2 = ${fmt(v)}`],
    };
  },
  content: {
    formula: ['P(s, n) = ((s − 2)·n² − (s − 4)·n) ÷ 2, where s is the number of sides and n the position in the sequence.'],
    body: [
      'A polygonal number counts the dots you need to build a regular polygon outward in layers. The triangular numbers 1, 3, 6, 10, 15 are the familiar case, and the square numbers 1, 4, 9, 16 are just n².',
      'Pick the number of sides and the position n to get the value. The bar chart compares the first six shapes at the same n. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the 10th triangular number?', a: 'P(3, 10) = (1 × 100 + 10) ÷ 2 = 55.' },
      { q: 'What are the 10th square, pentagonal and hexagonal numbers?', a: 'Square 100, pentagonal 145 and hexagonal 190.' },
      { q: 'How is this different from the sum of the first n numbers?', a: 'That sum is only the triangular case (3 sides). This calculator covers any number of sides.' },
      { q: 'Is every hexagonal number triangular?', a: 'Yes. The hexagonal number at n equals the triangular number at 2n − 1; for n = 10 that is 190, the 19th triangular number.' },
    ],
    sources: [{ label: 'Wikipedia, Polygonal number', url: 'https://en.wikipedia.org/wiki/Polygonal_number' }],
  },
  related: ['sum-of-first-n-numbers', 'sequence-calculator', 'square-root', 'factorial-calculator', 'stirling-bell-numbers'],
  examples: [
    // 3: (100+10)/2=55; 4: 200/2=100; 5: (300-10)/2=145; 6: (400-20)/2=190
    { values: { n: 10, s: '3' }, expect: { value: 55, tri: 55, sq: 100, pent: 145, hex: 190 }, tolerance: 1e-9 },
    // s=12, n=5: (10*25 - 8*5)/2 = 105
    { values: { n: 5, s: '12' }, expect: { value: 105 }, tolerance: 1e-9 },
  ],
});

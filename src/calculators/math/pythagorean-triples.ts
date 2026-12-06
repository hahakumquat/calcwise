import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export default defineCalculator({
  slug: 'pythagorean-triples',
  title: 'Pythagorean Triples Generator (Euclid)',
  category: 'math',
  description: 'Generate a Pythagorean triple from any two whole numbers m and n with Euclid’s formula, and see whether it is primitive. Includes a check that a² + b² = c².',
  keywords: ['pythagorean triples calculator', 'pythagorean triple generator', 'euclid formula', 'primitive pythagorean triple', '3 4 5 triangle'],
  updated: '2026-12-06',
  inputs: [
    { id: 'm', label: 'm (larger number)', type: 'number', default: 5, min: 2, max: 100000, step: 1, info: 'A whole number bigger than n.' },
    { id: 'n', label: 'n (smaller number)', type: 'number', default: 2, min: 1, max: 99999, step: 1, info: 'A whole number of at least 1 and less than m.' },
  ],
  outputs: [
    { id: 'c', label: 'Hypotenuse c', format: 'integer', primary: true, info: 'The longest side, found as c = m² + n².' },
    { id: 'a', label: 'Leg a', format: 'integer', info: 'The first leg, found as a = m² − n².' },
    { id: 'b', label: 'Leg b', format: 'integer', info: 'The second leg, found as b = 2 × m × n.' },
    { id: 'primitive', label: 'Primitive? (1 = yes, 0 = no)', format: 'integer', info: 'Primitive means a, b and c share no common factor. It happens when gcd(m, n) = 1 and m − n is odd.' },
  ],
  compute: (x) => {
    const m = num(x.m), n = num(x.n);
    if (m === null || n === null) return { c: null };
    if (!Number.isInteger(m) || !Number.isInteger(n) || n < 1 || m <= n) return { c: null, error: 'Enter whole numbers with m larger than n and n at least 1.' };
    const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
    const prim = gcd(m, n) === 1 && (m - n) % 2 === 1;
    return {
      a, b, c, primitive: prim ? 1 : 0,
      chart: { type: 'bar' as const, title: 'Side lengths', categories: ['a', 'b', 'c'], format: { format: 'integer' as const }, series: [{ name: 'Length', values: [a, b, c] }] },
      steps: [
        `a = ${m}² − ${n}² = ${a}`, `b = 2 × ${m} × ${n} = ${b}`, `c = ${m}² + ${n}² = ${c}`,
        `Check: ${a}² + ${b}² = ${a * a + b * b} = ${c}²`,
      ],
    };
  },
  content: {
    formula: ['a = m² − n², b = 2mn, c = m² + n², for whole numbers m > n ≥ 1. Then a² + b² = c².'],
    body: [
      'A Pythagorean triple is three whole numbers that fit a right triangle, like 3, 4, 5. Euclid’s formula builds one from any two whole numbers m and n with m larger than n.',
      'The triple is primitive when m and n share no common factor and exactly one of them is even. Otherwise it is a multiple of a smaller triple. Everything runs in your browser.',
    ],
    faq: [
      { q: 'What triple do m = 5 and n = 2 give?', a: 'a = 25 − 4 = 21, b = 2 × 5 × 2 = 20, c = 25 + 4 = 29. Check: 441 + 400 = 841 = 29². It is primitive.' },
      { q: 'How do I get 3, 4, 5?', a: 'Use m = 2 and n = 1: a = 3, b = 4, c = 5.' },
      { q: 'What do m = 7 and n = 4 give?', a: '33, 56 and 65. It is primitive because gcd(7, 4) = 1 and 7 − 4 is odd.' },
      { q: 'Why is m = 3, n = 1 not primitive?', a: 'It gives 8, 6, 10, which is 2 × (3, 4, 5). Both m and n are odd, so m − n is even.' },
    ],
    sources: [{ label: 'Wikipedia, Pythagorean triple', url: 'https://en.wikipedia.org/wiki/Pythagorean_triple' }],
  },
  related: ['pythagorean-theorem', 'gcf-lcm', 'square-root'],
  examples: [
    { values: { m: 5, n: 2 }, expect: { a: 21, b: 20, c: 29, primitive: 1 }, tolerance: 1e-9 },
    { values: { m: 7, n: 4 }, expect: { a: 33, b: 56, c: 65, primitive: 1 }, tolerance: 1e-9 },
    { values: { m: 3, n: 1 }, expect: { a: 8, b: 6, c: 10, primitive: 0 }, tolerance: 1e-9 },
  ],
});

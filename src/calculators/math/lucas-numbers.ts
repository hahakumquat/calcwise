import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const PHI = (1 + Math.sqrt(5)) / 2;
const MAX_N = 90;

// BigInt keeps every digit exact (L90 is about 4.6e18, past the 2^53 double limit).
function lucas(upTo: number): bigint[] {
  const l: bigint[] = [2n, 1n];
  for (let i = 2; i <= upTo; i++) l.push(l[i - 1] + l[i - 2]);
  return l;
}
// F0 = 0, F1 = 1
function fib(upTo: number): bigint[] {
  const f: bigint[] = [0n, 1n];
  for (let i = 2; i <= upTo; i++) f.push(f[i - 1] + f[i - 2]);
  return f;
}
const big = (b: bigint) => b.toLocaleString('en-US');

export default defineCalculator({
  slug: 'lucas-numbers',
  title: 'Lucas Numbers Calculator',
  category: 'math',
  description: 'Find the nth Lucas number, check L(n) = F(n-1) + F(n+1), get the sum of L0 to Ln and see the ratio close in on the golden ratio.',
  metaDescription: 'Find the nth Lucas number (2, 1, 3, 4, 7, 11...), its Fibonacci check, the sum of the first terms and the golden ratio gap. Exact up to n = 90.',
  updated: '2026-12-12',
  keywords: ['lucas numbers calculator', 'lucas sequence', 'nth lucas number', 'lucas numbers list', 'lucas vs fibonacci', 'golden ratio lucas'],
  inputs: [
    { id: 'n', label: 'Term number (n)', type: 'number', default: 10, min: 0, max: MAX_N, step: 1, info: 'Which Lucas number to find, from 0 to 90. The sequence starts L0 = 2, L1 = 1.' },
  ],
  outputs: [
    { id: 'ln', label: 'L(n)', format: 'text', primary: true, info: 'The nth Lucas number.' },
    { id: 'check', label: 'F(n−1) + F(n+1)', format: 'text', info: 'The Fibonacci check. It always equals L(n). Uses F0 = 0, F1 = 1 (and F(−1) = 1).' },
    { id: 'sum', label: 'Sum of L0 to L(n)', format: 'text', info: 'Equals L(n+2) − 1.' },
    { id: 'ratio', label: 'L(n) ÷ L(n−1)', format: 'number', precision: 7, info: 'Ratio of the term to the one before it. It approaches the golden ratio. Not defined for n = 0.' },
    { id: 'gap', label: 'Gap from golden ratio', format: 'number', precision: 7, info: 'The ratio minus 1.6180339887.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { ln: null };
    if (!Number.isInteger(n) || n < 0 || n > MAX_N) return { ln: null, error: `Enter a whole number from 0 to ${MAX_N}.` };
    const l = lucas(n + 2);
    const f = fib(n + 1);
    // F(-1) = F1 - F0 = 1
    const fPrev = n === 0 ? 1n : f[n - 1];
    const check = fPrev + f[n + 1];
    const sum = l[n + 2] - 1n;
    const ratio = n === 0 ? null : Number(l[n]) / Number(l[n - 1]);
    const ks = Array.from({ length: Math.min(n + 1, 15) }, (_, i) => i);
    const rs = Array.from({ length: 14 }, (_, i) => Number(l[i + 2]) / Number(l[i + 1]));
    return {
      ln: big(l[n]),
      check: big(check),
      sum: big(sum),
      ratio,
      gap: ratio === null ? null : ratio - PHI,
      tone: 'ok',
      badge: `L${n} = ${big(l[n])}`,
      chart: {
        type: 'line',
        title: 'L(k+1) ÷ L(k) closing in on the golden ratio',
        x: Array.from({ length: 14 }, (_, i) => i + 1),
        xLabel: 'k',
        yLabel: 'ratio',
        series: [{ name: 'L(k+1) ÷ L(k)', values: rs }],
      },
      steps: [
        `First terms: ${ks.map((k) => big(l[k])).join(', ')}${n >= 15 ? ', …' : ''}`,
        n >= 2 ? `L(${n}) = L(${n - 1}) + L(${n - 2}) = ${big(l[n - 1])} + ${big(l[n - 2])} = ${big(l[n])}` : `L(${n}) = ${big(l[n])} (starting value)`,
        `Check: F(${n - 1}) + F(${n + 1}) = ${big(fPrev)} + ${big(f[n + 1])} = ${big(check)}`,
        `Sum of L0 to L${n} = L(${n + 2}) − 1 = ${big(l[n + 2])} − 1 = ${big(sum)}`,
      ],
    };
  },
  content: {
    formula: ['L(0) = 2, L(1) = 1, L(n) = L(n−1) + L(n−2)', 'L(n) = F(n−1) + F(n+1)', 'L(0) + … + L(n) = L(n+2) − 1', 'L(n) ÷ L(n−1) → (1 + √5) ÷ 2 ≈ 1.6180339887'],
    body: [
      'The Lucas numbers follow the same rule as the Fibonacci numbers, where each term is the sum of the two before it, but start from different values: 2, 1, 3, 4, 7, 11, 18, 29, 47, 76, 123. This calculator gives the nth Lucas number, a check against the Fibonacci numbers, the sum of the terms so far and the ratio of neighbouring terms.',
      'Lucas and Fibonacci numbers are linked. Every Lucas number equals the Fibonacci number before it plus the one after it: L(n) = F(n−1) + F(n+1). For n = 10 that is F9 + F11 = 34 + 89 = 123.',
      'Add up L0 to L(n) and you always get L(n+2) − 1. For n = 10 the sum is L12 − 1 = 322 − 1 = 321. Divide a term by the one before it and the answer settles near 1.6180339887, the golden ratio. Results are exact up to n = 90.',
    ],
    faq: [
      { q: 'What is the 10th Lucas number?', a: 'L10 = 123. It equals F9 + F11 = 34 + 89, and the sum of L0 to L10 is 321, which is L12 − 1 = 322 − 1.' },
      { q: 'How are Lucas numbers different from Fibonacci numbers?', a: 'They use the same add-the-last-two rule but start with L0 = 2 and L1 = 1 instead of F0 = 0 and F1 = 1. That gives 2, 1, 3, 4, 7, 11 and so on.' },
      { q: 'Do the ratios approach the golden ratio?', a: 'Yes. L10 ÷ L9 = 123 ÷ 76 = 1.6184211, already within 0.0004 of 1.6180340. The ratio for n = 1 is 1 ÷ 2 = 0.5, and it is not defined for n = 0.' },
      { q: 'Why stop at 90?', a: 'L90 is about 4.6 × 10^18, which is past the largest integer a standard double stores exactly. Results here use exact integer arithmetic, and the limit keeps the output readable.' },
    ],
    sources: [{ label: 'OEIS A000032: Lucas numbers', url: 'https://oeis.org/A000032' }],
  },
  related: ['fibonacci', 'factorial-calculator', 'catalan-number'],
  examples: [
    // L: 2,1,3,4,7,11,18,29,47,76,123 ; F9 + F11 = 34 + 89 = 123 ; sum = 321 = L12 - 1 = 322 - 1 ; 123/76 = 1.6184211
    { values: { n: 10 }, expect: { ln: '123', check: '123', sum: '321', ratio: 1.6184211 }, tolerance: 0.0001 },
    // L0 = 2 = F(-1) + F1 = 1 + 1 ; sum = L0 = 2 = L2 - 1 = 3 - 1
    { values: { n: 0 }, expect: { ln: '2', check: '2', sum: '2' } },
    // L1 = 1 = F0 + F2 = 0 + 1 ; sum = 2 + 1 = 3 = L3 - 1 = 4 - 1 ; 1/2 = 0.5
    { values: { n: 1 }, expect: { ln: '1', check: '1', sum: '3', ratio: 0.5 }, tolerance: 0.0001 },
  ],
});

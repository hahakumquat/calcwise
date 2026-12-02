import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const EULER_GAMMA = 0.5772156649015329;

export default defineCalculator({
  slug: 'harmonic-number',
  title: 'Harmonic Number Calculator',
  category: 'math',
  description: 'Find the nth harmonic number H(n) = 1 + 1/2 + ... + 1/n, compare it with ln(n) + Euler-Mascheroni constant, and see how slowly the series grows.',
  keywords: ['harmonic number calculator', 'harmonic series partial sum', 'nth harmonic number', 'sum of 1/n', 'euler mascheroni constant', 'harmonic series divergence'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 10, min: 1, max: 10000000, step: 1, info: 'How many terms to add: 1 + 1/2 + 1/3 + ... + 1/n. Whole number from 1 to 10,000,000.' },
  ],
  outputs: [
    { id: 'h', label: 'Harmonic number H(n)', precision: 8, primary: true, info: 'The sum 1/1 + 1/2 + ... + 1/n, added exactly term by term.' },
    { id: 'approx', label: 'Approximation', precision: 8, info: 'ln(n) + γ + 1/(2n) − 1/(12n²), where γ ≈ 0.5772157 is the Euler-Mascheroni constant.' },
    { id: 'lnPlus', label: 'ln(n) + γ', precision: 8, info: 'The leading part of the approximation. The true value is just above it.' },
    { id: 'gap', label: 'Gap to ln(n) + γ', precision: 8, info: 'H(n) minus (ln n + γ). It is about 1/(2n) and shrinks to 0.' },
    { id: 'lastTerm', label: 'Last term 1/n', precision: 8, info: 'The size of the final term added.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { h: null };
    if (!Number.isInteger(n) || n < 1 || n > 10000000) return { h: null, error: 'Enter a whole number from 1 to 10,000,000.' };
    // Add smallest terms first to limit rounding error.
    let h = 0;
    for (let i = n; i >= 1; i--) h += 1 / i;
    const lnPlus = Math.log(n) + EULER_GAMMA;
    const approx = lnPlus + 1 / (2 * n) - 1 / (12 * n * n);
    const shown = Math.min(n, 20);
    const cats: string[] = [];
    const vals: number[] = [];
    let run = 0;
    for (let i = 1; i <= shown; i++) {
      run += 1 / i;
      cats.push(String(i));
      vals.push(run);
    }
    return {
      h,
      approx,
      lnPlus,
      gap: h - lnPlus,
      lastTerm: 1 / n,
      tone: 'ok',
      badge: `H(${n.toLocaleString('en-US')}) ≈ ${fmt(h, 5)}`,
      note: `Adding ${n.toLocaleString('en-US')} terms gives ${fmt(h, 6)}. The harmonic series never stops growing, but it grows about as slowly as ln(n).`,
      chart: {
        type: 'bar',
        title: n > 20 ? 'Running total H(k) for k = 1 to 20' : 'Running total H(k)',
        categories: cats,
        series: [{ name: 'H(k)', values: vals }],
        format: { format: 'number' },
        highlight: n <= 20 ? n - 1 : undefined,
      },
      steps: [
        `H(n) = 1 + 1/2 + 1/3 + ... + 1/${n.toLocaleString('en-US')} = ${fmt(h, 10)}`,
        `ln(n) + γ = ${fmt(Math.log(n), 8)} + ${fmt(EULER_GAMMA, 8)} = ${fmt(lnPlus, 8)}`,
        `Add 1/(2n) − 1/(12n²) to get ${fmt(approx, 10)}`,
      ],
    };
  },
  content: {
    formula: ['H(n) = 1 + 1/2 + 1/3 + ... + 1/n', 'H(n) ≈ ln(n) + γ + 1/(2n) − 1/(12n²)', 'γ = 0.5772156649... (Euler-Mascheroni constant)'],
    body: [
      'The nth harmonic number is the sum of the reciprocals of the first n whole numbers. It turns up in the average cost of quicksort, the coupon collector problem, the "stack of books overhanging a table" puzzle and the expected number of record highs in a random sequence.',
      'The harmonic series has no upper limit, but it grows very slowly. You need 4 terms to pass 2, 11 terms to pass 3, 31 terms to pass 4 and 83 terms to pass 5. For large n the value is close to ln(n) + γ, and the small corrections 1/(2n) − 1/(12n²) make the approximation accurate to many digits.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'H(10) = 1 + 0.5 + 0.3333 + 0.25 + 0.2 + 0.1667 + 0.1429 + 0.125 + 0.1111 + 0.1 = 7381/2520 ≈ 2.928968. The approximation ln 10 + γ + 1/20 − 1/1200 ≈ 2.928967 matches to six decimal places.',
        ],
      },
    ],
    faq: [
      { q: 'What is H(10)?', a: 'H(10) = 7381 ÷ 2520 ≈ 2.92896825.' },
      { q: 'What is H(100)?', a: 'H(100) ≈ 5.18737752. The approximation ln 100 + γ + 1/200 − 1/120000 gives the same value to about 10 digits.' },
      { q: 'What is H(5)?', a: '1 + 1/2 + 1/3 + 1/4 + 1/5 = 137 ÷ 60 ≈ 2.28333333.' },
      { q: 'Does the harmonic series converge?', a: 'No. It grows without bound, though very slowly: H(n) keeps increasing like ln(n). Even H(10,000,000) is only about 16.7.' },
      { q: 'What is the Euler-Mascheroni constant?', a: 'γ ≈ 0.5772157 is the limit of H(n) − ln(n) as n grows. It is the "gap" this page reports.' },
    ],
    sources: [
      { label: 'Harmonic number (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Harmonic_number' },
      { label: 'OEIS A001008: numerators of harmonic numbers', url: 'https://oeis.org/A001008' },
    ],
  },
  related: ['coupon-collector', 'sum-of-first-n-numbers', 'fibonacci', 'geometric-harmonic-mean'],
  examples: [
    // H(10) = 7381/2520 = 2.92896825...; approx ln10+γ+.05-1/1200 = 2.92896742
    { values: { n: 10 }, expect: { h: 2.92896825, approx: 2.92896742, lastTerm: 0.1 }, tolerance: 1e-6 },
    // H(5) = 137/60
    { values: { n: 5 }, expect: { h: 2.28333333, lastTerm: 0.2 }, tolerance: 1e-6 },
    // H(100) = 5.18737752 (approx 5.18737752)
    { values: { n: 100 }, expect: { h: 5.18737752, approx: 5.18737752 }, tolerance: 1e-6 },
  ],
});

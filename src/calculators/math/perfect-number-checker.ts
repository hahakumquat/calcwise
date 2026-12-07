import { defineCalculator } from '../../lib/types';

function properDivisors(n: number): number[] {
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d !== 0) continue;
    small.push(d);
    const q = n / d;
    if (q !== d) large.push(q);
  }
  return [...small, ...large.reverse()].filter((d) => d !== n);
}

export default defineCalculator({
  slug: 'perfect-number-checker',
  title: 'Perfect, Abundant or Deficient Number',
  category: 'math',
  description: 'Find out if a number is perfect, abundant or deficient by adding its proper divisors. See the full divisor list, the sum and how far it is from the number.',
  keywords: ['perfect number checker', 'abundant number', 'deficient number', 'sum of proper divisors', 'aliquot sum', 'is it a perfect number'],
  updated: '2026-11-29',
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 28, min: 1, max: 1000000000, step: 1, info: 'A positive whole number, up to 1,000,000,000.' }],
  outputs: [
    { id: 'verdict', label: 'Type', format: 'text', primary: true, info: 'Perfect if the proper divisors add up to the number, abundant if they add up to more, deficient if to less.' },
    { id: 'sum', label: 'Sum of proper divisors', format: 'integer', info: 'All divisors of the number except the number itself, added together. Also called the aliquot sum.' },
    { id: 'gap', label: 'Difference from the number', format: 'integer', info: 'How far the sum is from the number: sum minus n if abundant, n minus sum if deficient, 0 if perfect.' },
    { id: 'count', label: 'Proper divisors', format: 'integer', info: 'How many divisors the number has, not counting itself.' },
    { id: 'divisors', label: 'Divisor list', format: 'code', info: 'Every proper divisor in order.' },
    { id: 'first', label: 'First perfect numbers', format: 'text', info: 'The first four perfect numbers, for comparison.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > 1e9) return { verdict: null, error: 'Number must be at most 1,000,000,000.' };
    const d = properDivisors(n);
    const s = d.reduce((a, b) => a + b, 0);
    const kind = s === n ? 'perfect' : s > n ? 'abundant' : 'deficient';
    const gap = Math.abs(s - n);
    return {
      verdict: `${n.toLocaleString('en-US')} is ${kind}`,
      sum: s,
      gap,
      count: d.length,
      divisors: d.length ? d.join(', ') : 'None',
      first: '6, 28, 496, 8,128',
      tone: kind === 'perfect' ? 'good' : 'ok',
      badge: kind === 'perfect' ? 'Perfect' : kind === 'abundant' ? 'Abundant' : 'Deficient',
      note: kind === 'perfect' ? 'The proper divisors add up to exactly the number.' : kind === 'abundant' ? `The proper divisors add up to ${gap} more than the number.` : `The proper divisors add up to ${gap} less than the number.`,
      steps: [`Proper divisors of ${n}: ${d.length ? d.join(' + ') : 'none'}`, `Sum = ${s}`, `${s} ${s === n ? '=' : s > n ? '>' : '<'} ${n}, so ${n} is ${kind}`],
      chart: { type: 'bar', title: 'Number against the sum of its proper divisors', categories: ['Number', 'Sum of proper divisors'], series: [{ name: 'Value', values: [n, s] }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['s(n) = sum of all divisors of n except n', 's = n: perfect;  s > n: abundant;  s < n: deficient'],
    body: [
      'Add up every divisor of a number except the number itself. If the total equals the number, it is perfect. If the total is larger, the number is abundant. If it is smaller, the number is deficient. Most numbers are deficient, and every prime is, because its only proper divisor is 1.',
      'The calculator finds divisors by trial division up to the square root of the number: every divisor d at or below the root pairs with n ÷ d above it. That keeps it fast up to a billion. The number 1 has no proper divisors, so its sum is 0 and it is deficient.',
      'The first perfect numbers are 6, 28, 496 and 8,128. Perfect numbers are rare, and every known one is even.',
    ],
    faq: [
      { q: 'Is 28 a perfect number?', a: 'Yes. 1 + 2 + 4 + 7 + 14 = 28.' },
      { q: 'Is 12 abundant?', a: 'Yes. 1 + 2 + 3 + 4 + 6 = 16, which is 4 more than 12.' },
      { q: 'Is 15 deficient?', a: 'Yes. 1 + 3 + 5 = 9, which is 6 less than 15.' },
      { q: 'Is 496 perfect?', a: 'Yes. 1 + 2 + 4 + 8 + 16 + 31 + 62 + 124 + 248 = 496.' },
      { q: 'What are the first perfect numbers?', a: '6, 28, 496 and 8,128.' },
      { q: 'Is 1 perfect?', a: 'No. It has no proper divisors, so the sum is 0, and it is deficient.' },
    ],
  },
  related: ['prime-factorization', 'gcf-lcm', 'prime-number-checker', 'complex-number-calculator'],
  examples: [
    { values: { n: 28 }, expect: { sum: 28, gap: 0, count: 5 } },
    // 1+2+3+4+6 = 16
    { values: { n: 12 }, expect: { sum: 16, gap: 4, count: 5 } },
    // 1+3+5 = 9
    { values: { n: 15 }, expect: { sum: 9, gap: 6, count: 3 } },
    // 1+2+4+8+16+31+62+124+248 = 496
    { values: { n: 496 }, expect: { sum: 496, gap: 0, count: 9 } },
    { values: { n: 1 }, expect: { sum: 0, gap: 1, count: 0 } },
  ],
});

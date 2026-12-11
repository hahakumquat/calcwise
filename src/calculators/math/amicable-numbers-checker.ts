import { defineCalculator } from '../../lib/types';

function aliquot(n: number): number {
  if (n < 2) return 0;
  let s = 1;
  for (let d = 2; d * d <= n; d++) {
    if (n % d !== 0) continue;
    s += d;
    const q = n / d;
    if (q !== d) s += q;
  }
  return s;
}

export default defineCalculator({
  slug: 'amicable-numbers-checker',
  title: 'Amicable Numbers Checker',
  category: 'math',
  description: 'Find out if a number belongs to an amicable pair: two numbers that each equal the sum of the other\'s proper divisors, like 220 and 284.',
  keywords: ['amicable numbers', 'amicable numbers checker', 'amicable pair', '220 and 284', 'friendly numbers', 'sum of proper divisors pair'],
  updated: '2026-12-11',
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 220, min: 1, max: 1000000000, step: 1, info: 'A positive whole number, up to 1,000,000,000.' }],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Amicable if the sum of its proper divisors is a different number whose own sum of proper divisors is the original.' },
    { id: 'partner', label: 'Sum of proper divisors, s(n)', format: 'integer', info: 'The proper divisors of your number added together. If the number is amicable, this is its partner.' },
    { id: 'back', label: 'Sum of proper divisors of that, s(s(n))', format: 'integer', info: 'The proper-divisor sum of s(n). For an amicable pair this takes you back to your number.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > 1e9) return { verdict: null, error: 'Number must be at most 1,000,000,000.' };
    const m = aliquot(n);
    const back = m >= 1 ? aliquot(m) : 0;
    const amicable = m !== n && m > 0 && back === n;
    const perfect = m === n;
    const fmt = (x: number) => x.toLocaleString('en-US');
    return {
      verdict: amicable ? `${fmt(n)} and ${fmt(m)} are amicable` : `${fmt(n)} is not part of an amicable pair`,
      partner: m,
      back,
      tone: amicable ? 'good' : 'ok',
      badge: amicable ? 'Amicable' : perfect ? 'Perfect' : 'Not amicable',
      note: amicable ? `s(${n}) = ${m} and s(${m}) = ${n}, so they are partners.` : perfect ? `s(${n}) = ${n}, so it is a perfect number, not an amicable one.` : `s(${n}) = ${m}, but s(${m}) = ${back}, not ${n}.`,
      steps: [`s(${n}) = ${m}`, `s(${m}) = ${back}`, amicable ? `${back} = ${n} and ${m} ≠ ${n}, so the pair is amicable` : perfect ? `${m} = ${n}, so the number is perfect` : `${back} ≠ ${n}, so there is no amicable pair`],
      chart: { type: 'bar', title: 'Number, its divisor sum and the sum again', categories: [`n = ${n}`, `s(n) = ${m}`, `s(s(n)) = ${back}`], series: [{ name: 'Value', values: [n, m, back] }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['s(n) = sum of all divisors of n except n', 'n and m are amicable if s(n) = m, s(m) = n and m ≠ n'],
    body: [
      'Two different numbers are amicable if each one equals the sum of the other\'s proper divisors (the divisors that are smaller than the number itself). The smallest pair is 220 and 284. The proper divisors of 220 add up to 284, and the proper divisors of 284 add up to 220.',
      'The calculator works out s(n), the sum of the proper divisors of your number, then s(s(n)). If that second sum brings you back to the number you typed, and the partner is a different number, you have an amicable pair. If the partner equals the number, it is a perfect number instead.',
      'Other early pairs are 1184 and 1210, 2620 and 2924, and 5020 and 5564. Typing either number of a pair gives the same verdict.',
    ],
    faq: [
      { q: 'Are 220 and 284 amicable?', a: 'Yes. s(220) = 1 + 2 + 4 + 5 + 10 + 11 + 20 + 22 + 44 + 55 + 110 = 284, and s(284) = 1 + 2 + 4 + 71 + 142 = 220.' },
      { q: 'What is the partner of 1184?', a: '1210. s(1184) = 1210 and s(1210) = 1184.' },
      { q: 'Is 12 amicable?', a: 'No. s(12) = 16, but s(16) = 15, which does not bring you back to 12.' },
      { q: 'Is a perfect number amicable?', a: 'No. For 6, s(6) = 6, so the partner would be the number itself. Amicable pairs need two different numbers.' },
      { q: 'What is the smallest amicable pair?', a: '220 and 284.' },
    ],
  },
  related: ['perfect-number-checker', 'sum-of-divisors', 'number-of-divisors', 'prime-factorization'],
  examples: [
    // 1+2+4+5+10+11+20+22+44+55+110 = 284; 1+2+4+71+142 = 220
    { values: { n: 220 }, expect: { partner: 284, back: 220 } },
    { values: { n: 284 }, expect: { partner: 220, back: 284 } },
    // 1+2+3+4+6 = 16; 1+2+4+8 = 15
    { values: { n: 12 }, expect: { partner: 16, back: 15 } },
    { values: { n: 6 }, expect: { partner: 6, back: 6 } },
    { values: { n: 1184 }, expect: { partner: 1210, back: 1184 } },
  ],
});

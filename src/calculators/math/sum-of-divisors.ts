import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { primeFactors, factorString } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sum-of-divisors',
  title: 'Sum of Divisors Calculator (σ Function)',
  category: 'math',
  description: 'Find the sum of all divisors σ(n) and the aliquot sum of a number, see whether it is deficient, perfect or abundant, and list the divisors of small n.',
  keywords: ['sum of divisors calculator', 'sigma function calculator', 'aliquot sum calculator', 'abundant deficient perfect number', 'divisor function sigma', 'sum of factors of a number'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 12, min: 1, max: 1000000, step: 1, info: 'A whole number from 1 to 1,000,000. The calculator adds up every positive number that divides n exactly.' },
  ],
  outputs: [
    { id: 'sigma', label: 'σ(n), sum of all divisors', format: 'integer', primary: true, info: 'The sum of every positive divisor of n, including 1 and n itself.' },
    { id: 'aliquot', label: 'Aliquot sum s(n) = σ(n) − n', format: 'integer', info: 'The sum of the proper divisors, which are the divisors of n other than n itself.' },
    { id: 'kind', label: 'Classification', format: 'text', info: 'Deficient if s(n) < n, perfect if s(n) = n, abundant if s(n) > n.' },
    { id: 'factors', label: 'Prime factorisation', format: 'text', info: 'n written as a product of prime powers. σ(n) is built from these.' },
    { id: 'divisors', label: 'Divisors (n ≤ 200)', format: 'code', info: 'Every positive divisor of n in order. Shown only when n is 200 or less.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { sigma: null };
    if (!Number.isInteger(n) || n < 1 || n > 1000000) return { sigma: null, error: 'Enter a whole number from 1 to 1,000,000.' };
    const f = primeFactors(n);
    let sigma = 1;
    for (const [p, k] of f) sigma *= (p ** (k + 1) - 1) / (p - 1);
    const aliquot = sigma - n;
    const kind = aliquot < n ? 'Deficient' : aliquot === n ? 'Perfect' : 'Abundant';
    const showList = n <= 200;
    const divs: number[] = [];
    if (showList) for (let d = 1; d <= n; d++) if (n % d === 0) divs.push(d);
    const fs = n === 1 ? '1' : factorString(f);
    const note =
      kind === 'Perfect'
        ? `${n} is a perfect number: its proper divisors add up to exactly ${n}.`
        : kind === 'Abundant'
          ? `${n} is abundant: its proper divisors add up to ${aliquot}, which is ${aliquot - n} more than ${n}.`
          : `${n} is deficient: its proper divisors add up to ${aliquot}, which is ${n - aliquot} less than ${n}.`;
    return {
      sigma, aliquot, kind, factors: fs,
      divisors: showList ? divs.join(', ') : null,
      tone: 'ok',
      badge: kind,
      note,
      chart: {
        type: 'bar',
        title: `Proper divisors of ${n} added up, compared with ${n}`,
        categories: ['Aliquot sum s(n)', 'n'],
        series: [{ name: 'Value', values: [aliquot, n] }],
        format: { format: 'integer' },
      },
      steps: [
        `Factorise: ${n} = ${fs}`,
        n === 1 ? 'σ(1) = 1' : `σ(${n}) = ${f.map(([p, k]) => `(${p}${k > 1 ? `^${k + 1}` : '²'} − 1)/(${p} − 1)`).join(' × ')} = ${sigma}`,
        `s(${n}) = σ(${n}) − ${n} = ${sigma} − ${n} = ${aliquot}`,
        `${aliquot} ${aliquot < n ? '<' : aliquot === n ? '=' : '>'} ${n}, so ${n} is ${kind.toLowerCase()}.`,
      ],
    };
  },
  content: {
    formula: ['σ(n) = Π (p^(k+1) − 1) ÷ (p − 1) over each prime power p^k exactly dividing n', 'Aliquot sum s(n) = σ(n) − n', 'Deficient: s(n) < n; perfect: s(n) = n; abundant: s(n) > n'],
    body: [
      'The sum of divisors function σ(n) adds up every positive whole number that divides n exactly, including 1 and n. The aliquot sum s(n) leaves out n itself, so it is the sum of the proper divisors.',
      'Comparing s(n) with n sorts numbers into three kinds. If s(n) is smaller than n the number is deficient, if they are equal it is perfect, and if s(n) is larger the number is abundant. Perfect numbers such as 6, 28 and 496 are rare.',
      'The calculator factors n by trial division and uses the multiplicative formula, so each prime power p^k contributes 1 + p + … + p^k and the contributions are multiplied together. For n up to 200 it also lists the divisors so you can check the sum by hand.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '12 = 2² × 3. The prime power 2² contributes 1 + 2 + 4 = 7 and 3 contributes 1 + 3 = 4, so σ(12) = 7 × 4 = 28. Check by listing: 1 + 2 + 3 + 4 + 6 + 12 = 28. The aliquot sum is 28 − 12 = 16, which is more than 12, so 12 is abundant.',
        ],
      },
    ],
    faq: [
      { q: 'What is σ(12)?', a: '28. The divisors of 12 are 1, 2, 3, 4, 6 and 12. The aliquot sum is 16, so 12 is abundant.' },
      { q: 'What is σ(28)?', a: '56. The proper divisors 1, 2, 4, 7 and 14 add up to 28, so 28 is a perfect number.' },
      { q: 'What is σ of a prime?', a: 'For a prime p the only divisors are 1 and p, so σ(p) = p + 1. For example σ(97) = 98 and the aliquot sum is 1, so 97 is deficient.' },
      { q: 'What is σ(1)?', a: 'σ(1) = 1. The only divisor of 1 is 1, so the aliquot sum is 0 and 1 is deficient.' },
      { q: 'How large an n can I use?', a: 'Any whole number from 1 to 1,000,000. For example σ(720) = 2418. The divisor list is shown only when n is 200 or less.' },
    ],
    sources: [
      { label: 'Divisor function (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Divisor_function' },
      { label: 'Aliquot sum (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Aliquot_sum' },
      { label: 'Hardy & Wright, An Introduction to the Theory of Numbers, chapter 16' },
    ],
  },
  related: ['number-of-divisors', 'perfect-number-checker', 'prime-factorization', 'euler-totient'],
  examples: [
    // 12 = 2^2*3 -> (7)(4) = 28; aliquot 16 > 12 abundant (python brute force agrees)
    { values: { n: 12 }, expect: { sigma: 28, aliquot: 16, kind: 'Abundant', factors: '2² × 3', divisors: '1, 2, 3, 4, 6, 12' } },
    // 28 = 2^2*7 -> 7*8 = 56; aliquot 28 perfect
    { values: { n: 28 }, expect: { sigma: 56, aliquot: 28, kind: 'Perfect' } },
    // prime: 97+1
    { values: { n: 97 }, expect: { sigma: 98, aliquot: 1, kind: 'Deficient' } },
    // 720 = 2^4*3^2*5 -> 31*13*6 = 2418 (python brute force agrees)
    { values: { n: 720 }, expect: { sigma: 2418, aliquot: 1698, kind: 'Abundant' } },
    // 1,000,000 = 2^6*5^6 -> 127*19531 = 2480437 (python brute force agrees)
    { values: { n: 1000000 }, expect: { sigma: 2480437, aliquot: 1480437 } },
    { values: { n: 1 }, expect: { sigma: 1, aliquot: 0, kind: 'Deficient' } },
  ],
});

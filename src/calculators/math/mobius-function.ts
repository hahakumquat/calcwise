import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { primeFactors, factorString } from '../../lib/helpers/math-extra';

/** Möbius values μ(1..n) with a linear sieve. */
function mobiusTable(n: number): Int8Array {
  const mu = new Int8Array(n + 1);
  const comp = new Uint8Array(n + 1);
  const primes: number[] = [];
  if (n >= 1) mu[1] = 1;
  for (let i = 2; i <= n; i++) {
    if (!comp[i]) {
      primes.push(i);
      mu[i] = -1;
    }
    for (const p of primes) {
      const m = i * p;
      if (m > n) break;
      comp[m] = 1;
      if (i % p === 0) {
        mu[m] = 0;
        break;
      }
      mu[m] = -mu[i] as number;
    }
  }
  return mu;
}

export default defineCalculator({
  slug: 'mobius-function',
  title: 'Möbius Function Calculator μ(n)',
  category: 'math',
  description: 'Find the Möbius function μ(n) of a number from its prime factorisation, see whether it is squarefree, and get the Mertens function M(n) for n up to 1,000,000.',
  keywords: ['mobius function calculator', 'möbius function', 'mu(n) calculator', 'mertens function', 'squarefree number checker', 'mobius mu of n'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 30, min: 1, max: 1000000, step: 1, info: 'A whole number from 1 to 1,000,000.' },
  ],
  outputs: [
    { id: 'mu', label: 'μ(n)', format: 'integer', primary: true, info: '0 if n has a repeated prime factor, otherwise 1 for an even number of distinct primes and −1 for an odd number.' },
    { id: 'factors', label: 'Prime factorisation', format: 'text', info: 'n written as a product of prime powers.' },
    { id: 'squarefree', label: 'Squarefree?', format: 'text', info: 'Squarefree means no prime appears more than once in the factorisation, which is exactly when μ(n) is not 0.' },
    { id: 'mertens', label: 'Mertens function M(n)', format: 'integer', info: 'The running total μ(1) + μ(2) + … + μ(n).' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { mu: null };
    if (!Number.isInteger(n) || n < 1 || n > 1000000) return { mu: null, error: 'Enter a whole number from 1 to 1,000,000.' };
    const f = primeFactors(n);
    const squarefree = f.every(([, k]) => k === 1);
    const mu = !squarefree ? 0 : f.length % 2 === 0 ? 1 : -1;
    const fs = n === 1 ? '1' : factorString(f);
    const table = mobiusTable(n);
    let m = 0;
    const xs: number[] = [];
    const ys: number[] = [];
    const step = Math.max(1, Math.ceil(n / 100));
    for (let k = 1; k <= n; k++) {
      m += table[k];
      if (k % step === 0 || k === n) {
        xs.push(k);
        ys.push(m);
      }
    }
    const why = n === 1
      ? 'n = 1 has no prime factors, which is an even count (zero), so μ(1) = 1.'
      : !squarefree
        ? `A prime appears more than once in ${fs}, so μ(${n}) = 0.`
        : `${n} is squarefree with ${f.length} distinct prime${f.length === 1 ? '' : 's'}, an ${f.length % 2 === 0 ? 'even' : 'odd'} number, so μ(${n}) = ${mu}.`;
    return {
      mu, factors: fs, squarefree: squarefree ? 'Yes' : 'No', mertens: m,
      tone: 'ok',
      badge: `μ = ${mu}`,
      note: `${why} The Mertens function M(${n}) is ${m}.`,
      chart: {
        type: 'line',
        title: `Mertens function M(k) for k up to ${n}`,
        x: xs,
        xLabel: 'k',
        yLabel: 'M(k)',
        series: [{ name: 'M(k)', values: ys }],
      },
      steps: [
        `Factorise: ${n} = ${fs}`,
        n === 1 ? 'No prime factors, so μ(1) = 1.' : squarefree ? `All ${f.length} prime${f.length === 1 ? '' : 's'} appear once, so μ = (−1)^${f.length} = ${mu}.` : 'A prime is repeated, so μ = 0.',
        `M(${n}) = μ(1) + μ(2) + … + μ(${n}) = ${m}`,
      ],
    };
  },
  content: {
    formula: ['μ(n) = 0 if n has a squared prime factor', 'μ(n) = (−1)^k if n is a product of k distinct primes', 'μ(1) = 1', 'M(n) = μ(1) + μ(2) + … + μ(n)'],
    body: [
      'The Möbius function μ(n) is a number-theory function that only takes the values −1, 0 and 1. It is 0 when n is divisible by the square of a prime, and otherwise it is +1 or −1 depending on whether n has an even or odd number of distinct prime factors.',
      'The calculator factors n by trial division, shows the factorisation and applies the rule. It also reports whether n is squarefree, meaning no prime appears twice, which is the same as μ(n) ≠ 0.',
      'The Mertens function M(n) adds up μ(k) for every k up to n. It is computed with a sieve, so it is quick even for n = 1,000,000. The size of M(n) is closely linked to the Riemann hypothesis.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '30 = 2 × 3 × 5 has three distinct primes, so μ(30) = (−1)³ = −1. 12 = 2² × 3 has a repeated 2, so μ(12) = 0. 1 has no primes, so μ(1) = 1. The values of μ(1) to μ(10) are 1, −1, −1, 0, −1, 1, −1, 0, 0, 1, so M(10) = −1.',
        ],
      },
    ],
    faq: [
      { q: 'What is μ(30)?', a: '−1. 30 = 2 × 3 × 5 is squarefree with three distinct primes, and (−1)³ = −1.' },
      { q: 'What is μ(12)?', a: '0. 12 = 2² × 3 contains the repeated prime 2, so it is not squarefree.' },
      { q: 'What is μ(1)?', a: '1. By definition, 1 counts as a product of zero primes, and (−1)⁰ = 1.' },
      { q: 'What is μ of a prime?', a: '−1. A prime p has exactly one prime factor, so μ(p) = −1.' },
      { q: 'What is the Mertens function M(n)?', a: 'The running sum of μ(1) through μ(n). For example M(10) = −1 and M(100) = 1.' },
    ],
    sources: [
      { label: 'Möbius function (Wikipedia)', url: 'https://en.wikipedia.org/wiki/M%C3%B6bius_function' },
      { label: 'Mertens function (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Mertens_function' },
      { label: 'OEIS A008683: Möbius function', url: 'https://oeis.org/A008683' },
    ],
  },
  related: ['prime-factorization', 'euler-totient', 'number-of-divisors', 'sum-of-divisors'],
  examples: [
    // 30 = 2*3*5: three distinct primes -> -1
    { values: { n: 30 }, expect: { mu: -1, factors: '2 × 3 × 5', squarefree: 'Yes' } },
    // 12 = 2^2*3 -> 0
    { values: { n: 12 }, expect: { mu: 0, factors: '2² × 3', squarefree: 'No' } },
    { values: { n: 1 }, expect: { mu: 1, mertens: 1, squarefree: 'Yes' } },
    // mu(1..10) = 1,-1,-1,0,-1,1,-1,0,0,1 -> M(10) = -1
    { values: { n: 10 }, expect: { mu: 1, mertens: -1 } },
    // M(100) = 1 (OEIS A002321)
    { values: { n: 100 }, expect: { mertens: 1 } },
    // M(1000) = 2 (OEIS A002321)
    { values: { n: 1000 }, expect: { mertens: 2 } },
  ],
});

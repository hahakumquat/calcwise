import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { primeFactors, factorString } from '../../lib/helpers/math-extra';

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

export default defineCalculator({
  slug: 'euler-totient',
  title: "Euler's Totient Calculator (Phi Function)",
  category: 'math',
  description: "Find Euler's totient φ(n), the count of numbers from 1 to n that are coprime to n, with the prime factorisation and, for small n, the full list.",
  keywords: ['euler totient calculator', 'euler phi function calculator', 'totient function', 'phi of n', 'coprime numbers calculator', 'count of coprime numbers'],
  updated: '2026-12-02',
  inputs: [
    { id: 'n', label: 'n', type: 'number', default: 36, min: 1, max: 1000000, step: 1, info: 'A whole number from 1 to 1,000,000. The calculator counts how many numbers from 1 to n share no factor with n other than 1.' },
  ],
  outputs: [
    { id: 'phi', label: 'φ(n)', format: 'integer', primary: true, info: 'Euler\'s totient: how many integers k with 1 ≤ k ≤ n have gcd(k, n) = 1.' },
    { id: 'factors', label: 'Prime factorisation', format: 'text', info: 'n written as a product of prime powers. The totient only depends on the distinct primes.' },
    { id: 'ratio', label: 'φ(n) ÷ n', format: 'percent', precision: 2, info: 'The share of numbers up to n that are coprime to n.' },
    { id: 'coprimes', label: 'Coprime numbers (n ≤ 200)', format: 'code', info: 'Every k from 1 to n with gcd(k, n) = 1. Shown only when n is 200 or less.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { phi: null };
    if (!Number.isInteger(n) || n < 1 || n > 1000000) return { phi: null, error: 'Enter a whole number from 1 to 1,000,000.' };
    const f = primeFactors(n);
    let phi = n;
    for (const [p] of f) phi = (phi / p) * (p - 1);
    const showList = n <= 200;
    const list: number[] = [];
    if (showList) for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) list.push(k);
    const isPrime = n > 1 && f.length === 1 && f[0][1] === 1;
    return {
      phi, factors: n === 1 ? '1' : factorString(f), ratio: phi / n,
      coprimes: showList ? list.join(', ') : null,
      tone: 'ok',
      badge: `φ(${n}) = ${phi}`,
      note: isPrime ? `${n} is prime, so φ(${n}) = ${n} − 1.` : n === 1 ? 'By convention φ(1) = 1.' : showList ? `${phi} of the numbers from 1 to ${n} are coprime to ${n}.` : `n is above 200, so the list is not shown. φ(n) is computed from the prime factors.`,
      chart: {
        type: 'bar',
        title: `Numbers from 1 to ${n}: coprime to ${n} or not`,
        categories: ['Coprime to n', 'Share a factor with n'],
        series: [{ name: 'Count', values: [phi, n - phi] }],
        format: { format: 'integer' },
      },
      steps: [
        `Factorise: ${n} = ${n === 1 ? '1' : factorString(f)}`,
        n === 1 ? 'φ(1) = 1' : `φ(${n}) = ${n}${f.map(([p]) => ` × (1 − 1/${p})`).join('')} = ${phi}`,
      ],
    };
  },
  content: {
    formula: ['φ(n) = n × Π (1 − 1/p) over the distinct primes p dividing n', 'φ(p) = p − 1 for a prime p', 'φ(pᵏ) = pᵏ − pᵏ⁻¹'],
    body: [
      'Euler\'s totient function φ(n) counts the whole numbers from 1 to n that are coprime to n, meaning their greatest common divisor with n is 1. It appears in number theory and in RSA cryptography, where it sets the size of the group of invertible residues modulo n.',
      'To compute it, factor n into primes. Then multiply n by (1 − 1/p) for each distinct prime p. Repeated prime factors do not change the result. This tool factors by trial division, which is instant for n up to 1,000,000.',
      'When n is 200 or less it also lists every coprime value so you can check the count by eye.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '36 = 2² × 3². The distinct primes are 2 and 3, so φ(36) = 36 × (1/2) × (2/3) = 12. Brute force agrees: the numbers from 1 to 36 coprime to 36 are 1, 5, 7, 11, 13, 17, 19, 23, 25, 29, 31 and 35, which is 12 numbers.',
        ],
      },
    ],
    faq: [
      { q: 'What is φ(36)?', a: '12. Since 36 = 2² × 3², φ(36) = 36 × 1/2 × 2/3 = 12.' },
      { q: 'What is φ of a prime number?', a: 'For a prime p, every number from 1 to p − 1 is coprime to p, so φ(p) = p − 1. For example φ(97) = 96.' },
      { q: 'What is φ(1)?', a: 'φ(1) = 1, because the only number from 1 to 1 is 1 itself and gcd(1, 1) = 1.' },
      { q: 'How large an n can I use?', a: 'Any whole number from 1 to 1,000,000. For example φ(1,000,000) = 400,000. The list of coprime values is shown only when n is 200 or less.' },
      { q: 'Does it matter if a prime appears more than once in n?', a: 'No. Only the distinct primes enter the formula. 12 = 2² × 3 has φ(12) = 12 × 1/2 × 2/3 = 4.' },
    ],
    sources: [
      { label: "Euler's totient function (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Euler%27s_totient_function' },
      { label: 'Hardy & Wright, An Introduction to the Theory of Numbers, chapter 5' },
    ],
  },
  related: ['prime-factorization', 'gcf-lcm', 'prime-number-checker', 'farey-sequence'],
  examples: [
    // 36 = 2^2*3^2; 36*1/2*2/3 = 12; brute force in python also 12
    { values: { n: 36 }, expect: { phi: 12, factors: '2² × 3²', coprimes: '1, 5, 7, 11, 13, 17, 19, 23, 25, 29, 31, 35' } },
    // prime: 97-1
    { values: { n: 97 }, expect: { phi: 96 } },
    // 1,000,000 = 2^6*5^6; 10^6*1/2*4/5 = 400000 (python brute force agrees)
    { values: { n: 1000000 }, expect: { phi: 400000 } },
    // 12 = 2^2*3 -> 4, coprime 1,5,7,11
    { values: { n: 12 }, expect: { phi: 4, coprimes: '1, 5, 7, 11' } },
    { values: { n: 1 }, expect: { phi: 1 } },
  ],
});

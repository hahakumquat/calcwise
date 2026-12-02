import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { primeFactors, factorString } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'number-of-divisors',
  title: 'Number of Divisors Calculator',
  category: 'math',
  description: 'Count the divisors of a whole number, add them up, and list them all, with the prime factorisation and whether it is deficient, abundant or perfect.',
  keywords: ['number of divisors calculator', 'divisor count', 'sum of divisors', 'list all divisors', 'factors of a number', 'tau and sigma function', 'abundant deficient perfect number'],
  updated: '2026-12-02',
  layout: 'wide',
  inputs: [
    { id: 'n', label: 'Whole number (n)', type: 'number', default: 360, min: 1, max: 1000000000000, step: 1, info: 'A positive whole number up to 1,000,000,000,000.' },
  ],
  outputs: [
    { id: 'count', label: 'Number of divisors', format: 'integer', primary: true, info: 'Add 1 to each exponent in the prime factorisation and multiply them together.' },
    { id: 'sum', label: 'Sum of all divisors', format: 'integer', info: 'The sum of every divisor, including 1 and n. For p^k it is (p^(k+1) − 1) ÷ (p − 1), and the pieces multiply.' },
    { id: 'aliquot', label: 'Sum of proper divisors', format: 'integer', info: 'The sum of the divisors excluding n itself.' },
    { id: 'kind', label: 'Type', format: 'text', info: 'Deficient if the proper divisors add to less than n, abundant if more, perfect if equal.' },
    { id: 'factors', label: 'Prime factorisation', format: 'text', info: 'n written as a product of primes.' },
    { id: 'list', label: 'All divisors', format: 'code', info: 'Every divisor in increasing order.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { count: null };
    if (!Number.isInteger(n) || n < 1) return { count: null, error: 'Enter a whole number of at least 1.' };
    if (n > 1e12) return { count: null, error: 'Use a number up to 1,000,000,000,000.' };
    const f = primeFactors(n);
    let count = 1, sum = 1;
    for (const [p, k] of f) {
      count *= k + 1;
      sum *= (p ** (k + 1) - 1) / (p - 1);
    }
    let divs: number[] = [1];
    for (const [p, k] of f) {
      const next: number[] = [];
      for (const d of divs) for (let i = 0, m = 1; i <= k; i++, m *= p) next.push(d * m);
      divs = next;
    }
    divs.sort((a, b) => a - b);
    const aliquot = sum - n;
    const kind = n === 1 ? 'Deficient' : aliquot === n ? 'Perfect' : aliquot > n ? 'Abundant' : 'Deficient';
    const isPrime = n > 1 && count === 2;
    return {
      count, sum, aliquot, kind,
      factors: n === 1 ? '1' : factorString(f),
      list: divs.join(', '),
      tone: 'ok',
      badge: isPrime ? 'Prime' : kind,
      note: `${n} has ${count} divisors. Their sum is ${sum}, and the proper divisors add to ${aliquot}, so ${n} is ${kind.toLowerCase()}.`,
      chart: {
        type: 'bar',
        title: 'Choices per prime (multiply them for the divisor count)',
        categories: f.length ? f.map(([p, k]) => `${p}${k > 1 ? '^' + k : ''}`) : ['1'],
        series: [{ name: 'Choices (exponent + 1)', values: f.length ? f.map(([, k]) => k + 1) : [1] }],
        format: { format: 'integer' },
      },
      steps: [
        `${n} = ${n === 1 ? '1' : factorString(f)}`,
        `Number of divisors = ${f.length ? f.map(([, k]) => `(${k} + 1)`).join(' × ') : '1'} = ${count}`,
        `Sum of divisors = ${f.length ? f.map(([p, k]) => `(${p}^${k + 1} − 1) ÷ (${p} − 1)`).join(' × ') : '1'} = ${sum}`,
      ],
    };
  },
  content: {
    formula: ['n = p₁^a₁ × p₂^a₂ × …', 'Number of divisors = (a₁ + 1)(a₂ + 1)…', 'Sum of divisors = Π (p^(a+1) − 1) ÷ (p − 1)', 'Perfect if the sum of proper divisors equals n'],
    body: [
      'A divisor of n is a whole number that divides n with no remainder. Once you know the prime factorisation, you can count the divisors without listing them: each prime p with exponent a can be used 0 to a times, which gives a + 1 choices, and the choices multiply.',
      'The sum of the divisors works the same way. Each prime power contributes the geometric sum 1 + p + … + p^a, and the contributions multiply. Subtract n itself to get the sum of proper divisors, which decides whether n is deficient (less than n), abundant (more) or perfect (equal).',
      'A number with exactly 2 divisors is prime, and a perfect square has an odd number of divisors.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '360 = 2³ × 3² × 5. The number of divisors is (3 + 1)(2 + 1)(1 + 1) = 24. The sum is 15 × 13 × 6 = 1170, so the proper divisors add to 810, which is more than 360 and makes it abundant.',
        ],
      },
    ],
    faq: [
      { q: 'How many divisors does 360 have?', a: '24, from 360 = 2³ × 3² × 5 and (3 + 1)(2 + 1)(1 + 1) = 24. Their sum is 1170.' },
      { q: 'How many divisors does 28 have?', a: '6: 1, 2, 4, 7, 14 and 28. The proper divisors add to 28, so it is perfect.' },
      { q: 'How many divisors does a prime have?', a: 'Exactly 2, namely 1 and itself. For 97 the sum is 98.' },
      { q: 'Why do perfect squares have an odd number of divisors?', a: 'Divisors pair up as d and n ÷ d, except the square root, which pairs with itself. 36 has 9 divisors.' },
      { q: 'Is 12 abundant?', a: 'Yes. Its divisors add to 28, so the proper divisors add to 16, which is more than 12.' },
    ],
    sources: [
      { label: 'Divisor function (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Divisor_function' },
      { label: 'Divisor (Wolfram MathWorld)', url: 'https://mathworld.wolfram.com/Divisor.html' },
    ],
  },
  related: ['prime-factorization', 'perfect-number-checker', 'gcf-lcm', 'euler-totient'],
  examples: [
    // 360=2^3*3^2*5: tau=4*3*2=24; sigma=15*13*6=1170; aliquot 810; abundant
    { values: { n: 360 }, expect: { count: 24, sum: 1170, aliquot: 810, kind: 'Abundant', factors: '2³ × 3² × 5' } },
    // 28: tau 6; sigma 56; aliquot 28 perfect
    { values: { n: 28 }, expect: { count: 6, sum: 56, aliquot: 28, kind: 'Perfect', list: '1, 2, 4, 7, 14, 28' } },
    // 97 prime: tau 2; sigma 98; aliquot 1
    { values: { n: 97 }, expect: { count: 2, sum: 98, aliquot: 1, kind: 'Deficient' } },
  ],
});

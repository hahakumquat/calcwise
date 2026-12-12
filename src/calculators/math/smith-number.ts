import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_N = 1e12;

function digitSum(n: number): number {
  let t = 0;
  for (const c of String(n)) t += Number(c);
  return t;
}

// Prime factors with multiplicity by trial division (at most 1e6 steps for n up to 1e12).
function factor(n: number): number[] {
  const f: number[] = [];
  let m = n;
  while (m % 2 === 0) { f.push(2); m /= 2; }
  for (let p = 3; p * p <= m; p += 2) {
    while (m % p === 0) { f.push(p); m /= p; }
  }
  if (m > 1) f.push(m);
  return f;
}

export default defineCalculator({
  slug: 'smith-number',
  title: 'Smith Number Checker',
  category: 'math',
  description: 'Check if a number is a Smith number: composite, with a digit sum equal to the digit sums of its prime factors added together. Shows the full working.',
  metaDescription: 'Is your number a Smith number? Compare its digit sum with the digit sums of its prime factors (counted with multiplicity). Works for whole numbers up to 10^12.',
  updated: '2026-12-12',
  keywords: ['smith number', 'smith number checker', 'is it a smith number', 'smith numbers list', 'digit sum prime factors', 'smith number calculator'],
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 4937775, min: 1, max: MAX_N, step: 1, info: 'A positive whole number, up to 1,000,000,000,000.' }],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Smith if the number is composite and its digit sum equals the digit sums of its prime factors added together.' },
    { id: 'digitSum', label: 'Digit sum of n', format: 'integer', info: 'The digits of the number added together.' },
    { id: 'factorSum', label: 'Digit sums of prime factors', format: 'integer', info: 'Add up the digit sum of every prime factor, repeating a factor as often as it divides n. Zero for 1.' },
    { id: 'factors', label: 'Prime factorisation', format: 'text', info: 'The prime factors, repeated by multiplicity.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > MAX_N) return { verdict: null, error: 'Number must be at most 1,000,000,000,000.' };
    const ds = digitSum(n);
    const fs = n === 1 ? [] : factor(n);
    const fsum = fs.reduce((t, p) => t + digitSum(p), 0);
    const prime = n > 1 && fs.length === 1;
    const smith = n > 1 && !prime && ds === fsum;
    const shown = n.toLocaleString('en-US');
    const fText = n === 1 ? '1 has no prime factors' : fs.join(' × ');
    const parts = fs.map((p) => String(p).split('').join(' + ')).join(' + ');
    let verdict: string;
    let note: string;
    if (n === 1) {
      verdict = `${shown} is not a Smith number`;
      note = '1 is neither prime nor composite, so it is not a Smith number.';
    } else if (prime) {
      verdict = `${shown} is not a Smith number`;
      note = `${shown} is prime. Smith numbers must be composite.`;
    } else {
      verdict = `${shown} ${smith ? 'is' : 'is not'} a Smith number`;
      note = smith ? `Digit sum ${ds} equals the factor digit sums ${fsum}.` : `Digit sum ${ds} does not equal the factor digit sums ${fsum}.`;
    }
    return {
      verdict,
      digitSum: ds,
      factorSum: fsum,
      factors: fText,
      tone: smith ? 'good' : 'ok',
      badge: smith ? 'Smith' : prime ? 'Prime' : 'Not Smith',
      note,
      steps: [
        `Digit sum of ${n}: ${String(n).split('').join(' + ')} = ${ds}`,
        n === 1 ? 'No prime factors' : `Prime factors: ${fText}`,
        n === 1 ? 'Factor digit sum: 0' : `Factor digit sums: ${parts} = ${fsum}`,
        n === 1 ? 'Not composite, so not Smith' : prime ? 'Prime numbers are excluded by definition' : ds === fsum ? `${ds} = ${fsum}, so it is a Smith number` : `${ds} ≠ ${fsum}, so it is not a Smith number`,
      ],
      chart: { type: 'bar', title: 'Digit sum of n against factor digit sums', categories: ['n', 'Prime factors'], series: [{ name: 'Digit sum', values: [ds, fsum] }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['s(n) = sum of the digits of n', 'Smith if n is composite and s(n) = sum of s(p) over its prime factors p, counted with multiplicity'],
    body: [
      'A Smith number is a composite number whose digit sum equals the combined digit sums of its prime factors, with repeated factors counted each time. Take 22 = 2 × 11. The digit sum of 22 is 2 + 2 = 4, and the factors give 2 + (1 + 1) = 4, so 22 is a Smith number.',
      'Prime numbers are never Smith numbers, because the definition requires a composite number. The number 1 is excluded too. The first few Smith numbers are 4, 22, 27, 58, 85, 94, 121 (OEIS A006753).',
      'The name comes from Albert Wilansky, who noticed the property in his brother-in-law Harold Smith\'s phone number, 493-7775. That number is 4,937,775 = 3 × 5 × 5 × 65,837, with digit sum 42 and factor digit sums 3 + 5 + 5 + 29 = 42. This calculator accepts whole numbers up to 1,000,000,000,000.',
    ],
    faq: [
      { q: 'Is 22 a Smith number?', a: 'Yes. 22 = 2 × 11. Its digit sum is 4, and the factors give 2 + 1 + 1 = 4.' },
      { q: 'Is 27 a Smith number?', a: 'Yes. 27 = 3 × 3 × 3. Its digit sum is 2 + 7 = 9, and the factors give 3 + 3 + 3 = 9.' },
      { q: 'Is 4,937,775 a Smith number?', a: 'Yes. 4,937,775 = 3 × 5 × 5 × 65,837. The digit sum is 42, and the factors give 3 + 5 + 5 + 29 = 42.' },
      { q: 'Is 100 a Smith number?', a: 'No. Its digit sum is 1, but 100 = 2 × 2 × 5 × 5 gives 2 + 2 + 5 + 5 = 14.' },
      { q: 'Are prime numbers Smith numbers?', a: 'No. Smith numbers must be composite, so primes such as 13 are excluded even though their digit sum matches itself.' },
    ],
    sources: [{ label: 'OEIS A006753: Smith numbers', url: 'https://oeis.org/A006753' }, { label: 'Wikipedia: Smith number', url: 'https://en.wikipedia.org/wiki/Smith_number' }],
  },
  related: ['prime-factorization', 'digit-sum-digital-root', 'harshad-number', 'prime-number-checker'],
  examples: [
    // 22 = 2 x 11: 2+2 = 4 ; 2 + (1+1) = 4
    { values: { n: 22 }, expect: { digitSum: 4, factorSum: 4, factors: '2 × 11' } },
    // 27 = 3^3: 2+7 = 9 ; 3+3+3 = 9
    { values: { n: 27 }, expect: { digitSum: 9, factorSum: 9, factors: '3 × 3 × 3' } },
    // 4937775: 4+9+3+7+7+7+5 = 42 ; 3+5+5+(6+5+8+3+7 = 29) = 42
    { values: { n: 4937775 }, expect: { digitSum: 42, factorSum: 42, factors: '3 × 5 × 5 × 65837' } },
    // 100 = 2x2x5x5: 1 vs 14
    { values: { n: 100 }, expect: { digitSum: 1, factorSum: 14 } },
    // 13 prime: digit sum 4, factor digit sum 4 but excluded
    { values: { n: 13 }, expect: { digitSum: 4, factorSum: 4 } },
  ],
});

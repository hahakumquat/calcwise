import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_N = 1e12;

// Fibonacci numbers 1, 2, 3, 5, 8, ... up to n (F2 onward, no repeated 1).
function fibUpTo(n: number): number[] {
  const f = [1, 2];
  while (f[f.length - 1] + f[f.length - 2] <= n) f.push(f[f.length - 1] + f[f.length - 2]);
  return f;
}

export default defineCalculator({
  slug: 'zeckendorf-representation',
  title: 'Zeckendorf Representation Calculator',
  category: 'math',
  description: 'Write any whole number as a sum of non-consecutive Fibonacci numbers (Zeckendorf form). See each term, the term count and the step-by-step greedy method.',
  metaDescription: 'Write a number as a sum of non-consecutive Fibonacci numbers using Zeckendorf\'s theorem. See the terms, the count and the greedy steps. Works up to 1 trillion.',
  updated: '2026-12-12',
  keywords: ['zeckendorf representation', 'zeckendorf theorem calculator', 'write number as sum of fibonacci numbers', 'fibonacci representation of a number', 'fibonacci coding', 'sum of non-consecutive fibonacci numbers'],
  inputs: [
    { id: 'n', label: 'Number (n)', type: 'number', default: 100, min: 1, max: MAX_N, step: 1, info: 'A positive whole number, up to 1,000,000,000,000.' },
  ],
  outputs: [
    { id: 'sum', label: 'Zeckendorf sum', format: 'text', primary: true, info: 'The number written as a sum of Fibonacci numbers, largest first.' },
    { id: 'count', label: 'Number of terms', format: 'integer', info: 'How many Fibonacci numbers are added.' },
    { id: 'largest', label: 'Largest term', format: 'integer', info: 'The biggest Fibonacci number not above n.' },
    { id: 'terms', label: 'Terms', format: 'code', info: 'The Fibonacci numbers used, separated by commas.' },
  ],
  compute: (v) => {
    const n = num(v.n);
    if (n === null) return { sum: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { sum: null, error: 'Use a whole number that is 1 or more.' };
    if (n > MAX_N) return { sum: null, error: 'Number must be at most 1,000,000,000,000.' };
    const fibs = fibUpTo(n);
    const terms: number[] = [];
    const steps: string[] = [];
    let rem = n;
    for (let i = fibs.length - 1; i >= 0 && rem > 0; i--) {
      if (fibs[i] <= rem) {
        steps.push(`${rem.toLocaleString('en-US')}: the largest Fibonacci number not above it is ${fibs[i].toLocaleString('en-US')}, leaving ${(rem - fibs[i]).toLocaleString('en-US')}`);
        terms.push(fibs[i]);
        rem -= fibs[i];
        i--; // the next term can never be the neighbouring Fibonacci number
      }
    }
    const text = terms.map((t) => t.toLocaleString('en-US')).join(' + ');
    return {
      sum: terms.length === 1 ? `${n.toLocaleString('en-US')} = ${text} (a Fibonacci number)` : `${n.toLocaleString('en-US')} = ${text}`,
      count: terms.length,
      largest: terms[0],
      terms: terms.join(', '),
      tone: 'ok',
      badge: `${terms.length} ${terms.length === 1 ? 'term' : 'terms'}`,
      steps,
      chart: { type: 'bar', title: 'Fibonacci terms in the sum', categories: terms.map((t) => String(t)), series: [{ name: 'Value', values: terms }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['Take the largest Fibonacci number F not above the remainder r', 'r becomes r − F; repeat until r = 0', 'Fibonacci numbers used: 1, 2, 3, 5, 8, 13, 21, ...'],
    body: [
      'Zeckendorf\'s theorem says every positive whole number can be written in exactly one way as a sum of Fibonacci numbers, as long as no two of them are neighbours in the sequence 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. This calculator finds that sum and shows each step.',
      'The method is greedy. Take the largest Fibonacci number that is not above your number, subtract it, and repeat with what is left. For 100 the largest is 89, leaving 11. Then 8 leaves 3, and 3 leaves 0. So 100 = 89 + 8 + 3, which is 3 terms.',
      'The greedy choice also guarantees the terms are never consecutive Fibonacci numbers. Fibonacci numbers themselves, such as 89, need only one term. The limit is 1,000,000,000,000, which needs a Fibonacci list of about 60 numbers.',
    ],
    faq: [
      { q: 'What is 100 as a sum of Fibonacci numbers?', a: '100 = 89 + 8 + 3. That is 3 terms, and the largest term is 89.' },
      { q: 'What is the Zeckendorf representation of 4?', a: '4 = 3 + 1. The largest Fibonacci number not above 4 is 3, which leaves 1.' },
      { q: 'What is the Zeckendorf representation of 1?', a: '1 = 1. It is a Fibonacci number, so it needs one term.' },
      { q: 'Is the representation unique?', a: 'Yes. Zeckendorf\'s theorem says there is exactly one way to write each positive whole number as a sum of non-consecutive Fibonacci numbers.' },
      { q: 'Why does the list start 1, 2, 3, 5?', a: 'The Fibonacci number 1 appears twice in the usual sequence. Using it once keeps the representation unique.' },
    ],
    sources: [{ label: 'Zeckendorf\'s theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Zeckendorf%27s_theorem' }],
  },
  related: ['fibonacci', 'lucas-numbers', 'prime-factorization'],
  examples: [
    // Fibonacci: 1,2,3,5,8,13,21,34,55,89,144. 100-89 = 11; 11-8 = 3; 3-3 = 0
    { values: { n: 100 }, expect: { sum: '100 = 89 + 8 + 3', count: 3, largest: 89, terms: '89, 8, 3' } },
    // 4-3 = 1; 1-1 = 0
    { values: { n: 4 }, expect: { sum: '4 = 3 + 1', count: 2, largest: 3 } },
    // 1 is a Fibonacci number
    { values: { n: 1 }, expect: { count: 1, largest: 1 } },
  ],
});

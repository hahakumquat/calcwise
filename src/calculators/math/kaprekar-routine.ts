import { defineCalculator } from '../../lib/types';

function step(n: number): number {
  const d = String(n).padStart(4, '0').split('').sort();
  const asc = Number(d.join(''));
  const desc = Number(d.reverse().join(''));
  return desc - asc;
}
const pad = (n: number) => String(n).padStart(4, '0');

export default defineCalculator({
  slug: 'kaprekar-routine',
  title: 'Kaprekar Routine (6174)',
  category: 'math',
  description: 'Run the Kaprekar routine on a 4-digit number: sort the digits high to low, subtract the low to high version and repeat until you land on 6174.',
  keywords: ['kaprekar routine', 'kaprekar constant', '6174', 'kaprekar 6174 calculator', 'kaprekar number', 'digits descending minus ascending'],
  updated: '2026-12-11',
  inputs: [{ id: 'n', label: '4-digit number', type: 'number', default: 3524, min: 0, max: 9999, step: 1, info: 'A number from 0 to 9999, treated as 4 digits with leading zeros (so 12 means 0012). The digits must not all be the same.' }],
  outputs: [
    { id: 'count', label: 'Steps to reach 6174', format: 'integer', primary: true, info: 'How many descending-minus-ascending subtractions it takes to reach 6174.' },
    { id: 'chain', label: 'Chain', format: 'code', info: 'The starting number and the result of each step, with leading zeros kept.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { count: null, note: 'Enter a number from 0 to 9999.' };
    if (!Number.isInteger(n) || n < 0 || n > 9999) return { count: null, error: 'Use a whole number from 0 to 9999.' };
    const s = pad(n);
    if (new Set(s.split('')).size === 1) return { count: null, error: `${s} has all digits the same, so the routine reaches 0 and never gets to 6174. Try different digits.` };
    const chain = [n];
    const lines: string[] = [];
    while (chain[chain.length - 1] !== 6174) {
      const cur = chain[chain.length - 1];
      const d = pad(cur).split('').sort();
      const asc = d.join('');
      const desc = [...d].reverse().join('');
      const next = step(cur);
      lines.push(`${desc} − ${asc} = ${pad(next)}`);
      chain.push(next);
    }
    const c = chain.length - 1;
    return {
      count: c,
      chain: chain.map(pad).join(' → '),
      tone: 'good',
      badge: c === 0 ? 'Already 6174' : `${c} step${c === 1 ? '' : 's'}`,
      note: c === 0 ? '6174 is the Kaprekar constant: one more round gives 6174 again.' : `Reaches 6174 after ${c} step${c === 1 ? '' : 's'}. No 4-digit number needs more than 7.`,
      steps: c === 0 ? ['7641 − 1467 = 6174'] : lines,
      chart: { type: 'bar', title: 'Value at each step', categories: chain.map((_, i) => (i === 0 ? 'Start' : `Step ${i}`)), series: [{ name: 'Value', values: chain }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['next = (digits sorted high to low) − (digits sorted low to high), kept to 4 digits', 'repeat until next = 6174, the Kaprekar constant'],
    body: [
      'Pick any 4-digit number whose digits are not all the same. Arrange its digits from largest to smallest, then from smallest to largest, and subtract the second from the first. Do the same with the result, keeping leading zeros so there are always 4 digits. After at most 7 rounds you reach 6174, and every round after that gives 6174 again.',
      'The discovery is credited to the Indian mathematician D. R. Kaprekar in 1949. If the digits are all the same, such as 1111, the first subtraction gives 0 and the routine goes nowhere, so the calculator rejects those.',
      'Leading zeros count. Typing 12 is read as 0012, and a result like 999 is read as 0999 before the digits are sorted.',
    ],
    faq: [
      { q: 'How does 3524 reach 6174?', a: '5432 − 2345 = 3087, then 8730 − 0378 = 8352, then 8532 − 2358 = 6174. That is 3 steps.' },
      { q: 'How many steps does 1234 take?', a: '3 steps: 4321 − 1234 = 3087, then 8352, then 6174.' },
      { q: 'What happens with 6174 itself?', a: 'It is already the constant, so it takes 0 steps. One more round gives 7641 − 1467 = 6174 again.' },
      { q: 'What is the maximum number of steps?', a: 'No valid 4-digit start needs more than 7 steps.' },
      { q: 'Why are numbers like 1111 rejected?', a: 'With all digits equal, the largest and smallest arrangements are identical, so the difference is 0 and never reaches 6174.' },
    ],
  },
  related: ['happy-number-checker', 'digit-sum-digital-root', 'collatz-steps', 'armstrong-number-checker'],
  examples: [
    // 5432-2345=3087; 8730-0378=8352; 8532-2358=6174
    { values: { n: 3524 }, expect: { count: 3 } },
    // 4321-1234=3087 -> 8352 -> 6174
    { values: { n: 1234 }, expect: { count: 3 } },
    { values: { n: 6174 }, expect: { count: 0 } },
    // 2111: 2111-1112=999; 9990-0999=8991; 9981-1899=8082; 8820-0288=8532; 8532-2358=6174
    { values: { n: 2111 }, expect: { count: 5 } },
  ],
});

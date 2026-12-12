import { defineCalculator } from '../../lib/types';

function digitSum(n: number): number {
  let t = 0;
  for (const c of String(n)) t += Number(c);
  return t;
}

const isHarshad = (n: number) => n % digitSum(n) === 0;

export default defineCalculator({
  slug: 'harshad-number',
  title: 'Harshad (Niven) Number Checker',
  category: 'math',
  description: 'Check if a number is a Harshad (Niven) number: divisible by its own digit sum. See the digit sum, the quotient and the next five Harshad numbers.',
  keywords: ['harshad number', 'niven number', 'harshad number checker', 'is it a harshad number', 'divisible by digit sum', 'harshad number program'],
  updated: '2026-12-12',
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 156, min: 1, max: 1000000000000, step: 1, info: 'A positive whole number, up to 1,000,000,000,000.' }],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Harshad (Niven) if the number is divisible by the sum of its digits.' },
    { id: 'sum', label: 'Digit sum (s)', format: 'integer', info: 'The digits of the number added together.' },
    { id: 'quotient', label: 'n ÷ s', format: 'number', info: 'The number divided by its digit sum. A whole number means it is a Harshad number.' },
    { id: 'next', label: 'Next five Harshad numbers above n', format: 'code', info: 'The five smallest Harshad numbers greater than your number.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > 1e12) return { verdict: null, error: 'Number must be at most 1,000,000,000,000.' };
    const s = digitSum(n);
    const yes = n % s === 0;
    const q = n / s;
    const next: number[] = [];
    for (let i = n + 1; next.length < 5; i++) if (isHarshad(i)) next.push(i);
    const plus = String(n).split('').join(' + ');
    return {
      verdict: `${n.toLocaleString('en-US')} ${yes ? 'is' : 'is not'} a Harshad number`,
      sum: s,
      quotient: q,
      next: next.join(', '),
      tone: yes ? 'good' : 'ok',
      badge: yes ? 'Harshad' : 'Not Harshad',
      note: yes ? `${n} ÷ ${s} = ${q}, a whole number.` : `${n} ÷ ${s} = ${Number(q.toFixed(4))}, which is not a whole number.`,
      steps: [`Digit sum: ${plus} = ${s}`, `${n} ÷ ${s} = ${Number(q.toFixed(4))}`, yes ? 'Whole number, so it is a Harshad number' : `Remainder ${n % s}, so it is not a Harshad number`],
      chart: { type: 'bar', title: 'Number against its digit sum', categories: ['Number', 'Digit sum'], series: [{ name: 'Value', values: [n, s] }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['s = sum of the digits of n', 'Harshad (Niven) if n mod s = 0', 'quotient = n ÷ s'],
    body: [
      'A Harshad number, also called a Niven number, is a positive whole number that is divisible by the sum of its own digits. Take 156: its digits add up to 1 + 5 + 6 = 12, and 156 ÷ 12 = 13 exactly, so 156 is a Harshad number.',
      'The name comes from the Sanskrit for "great joy". Every number from 1 to 10 is Harshad, as are 12, 18, 20, 21, 24, 27 and 30. The number 19 is not: its digit sum is 10, and 19 ÷ 10 = 1.9. Harshad numbers are listed as OEIS A005349.',
      'Besides checking your number, the calculator lists the next five Harshad numbers above it. The upper limit is 1,000,000,000,000.',
    ],
    faq: [
      { q: 'Is 156 a Harshad number?', a: 'Yes. Its digit sum is 1 + 5 + 6 = 12, and 156 ÷ 12 = 13 exactly. The next five Harshad numbers after it are 162, 171, 180, 190 and 192.' },
      { q: 'Is 19 a Harshad number?', a: 'No. Its digit sum is 1 + 9 = 10, and 19 ÷ 10 = 1.9, which is not a whole number.' },
      { q: 'Is 1729 a Harshad number?', a: 'Yes. Its digit sum is 1 + 7 + 2 + 9 = 19, and 1729 = 19 × 91.' },
      { q: 'What is the difference between a Harshad and a Niven number?', a: 'Nothing. They are two names for the same idea: a number divisible by its digit sum.' },
      { q: 'Are all single-digit numbers Harshad numbers?', a: 'Yes. A single digit is its own digit sum, so n ÷ n = 1.' },
    ],
  },
  related: ['digit-sum-digital-root', 'divisibility-checker', 'happy-number-checker', 'armstrong-number-checker', 'smith-number'],
  examples: [
    // 1+5+6 = 12; 156/12 = 13; next Harshad above 156: 162 (9+... 1+6+2=9, 18), 171 (9), 180 (9), 190 (10), 192 (12)
    { values: { n: 156 }, expect: { sum: 12, quotient: 13, next: '162, 171, 180, 190, 192' } },
    // 1+9 = 10; 19/10 = 1.9
    { values: { n: 19 }, expect: { sum: 10, quotient: 1.9 } },
    // 1+7+2+9 = 19; 1729/19 = 91
    { values: { n: 1729 }, expect: { sum: 19, quotient: 91 } },
  ],
});

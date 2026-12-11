import { defineCalculator } from '../../lib/types';

function powerSum(n: number): number {
  const s = String(n);
  const k = s.length;
  let t = 0;
  for (const c of s) t += Number(c) ** k;
  return t;
}

export default defineCalculator({
  slug: 'armstrong-number-checker',
  title: 'Armstrong Number Checker',
  category: 'math',
  description: 'Check if a number is an Armstrong (narcissistic) number: its digits, each raised to the digit count, add up to itself. Lists all up to your number.',
  keywords: ['armstrong number checker', 'narcissistic number', 'armstrong number program', 'is it an armstrong number', 'armstrong numbers list', 'digit power sum'],
  updated: '2026-12-11',
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 9474, min: 1, max: 1000000, step: 1, info: 'A positive whole number, up to 1,000,000.' }],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Armstrong if the digits, each raised to the power of the digit count, add up to the number.' },
    { id: 'digits', label: 'Digits (k)', format: 'integer', info: 'How many digits the number has. Each digit is raised to this power.' },
    { id: 'sum', label: 'Sum of digit powers', format: 'integer', info: 'Each digit raised to the power k, added together.' },
    { id: 'count', label: 'Armstrong numbers up to this number', format: 'integer', info: 'How many Armstrong numbers there are from 1 up to and including your number (the single digits 1 to 9 count).' },
    { id: 'list', label: 'Armstrong numbers up to this number', format: 'code', info: 'Every Armstrong number from 1 up to your number.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > 1e6) return { verdict: null, error: 'Number must be at most 1,000,000.' };
    const k = String(n).length;
    const s = powerSum(n);
    const yes = s === n;
    const all: number[] = [];
    for (let i = 1; i <= n; i++) if (powerSum(i) === i) all.push(i);
    const terms = String(n).split('').map((d) => `${d}^${k}`).join(' + ');
    const vals = String(n).split('').map((d) => String(Number(d) ** k)).join(' + ');
    return {
      verdict: `${n.toLocaleString('en-US')} ${yes ? 'is' : 'is not'} an Armstrong number`,
      digits: k,
      sum: s,
      count: all.length,
      list: all.join(', '),
      tone: yes ? 'good' : 'ok',
      badge: yes ? 'Armstrong' : 'Not Armstrong',
      note: yes ? `The digit powers add up to exactly ${n}.` : `The digit powers add up to ${s}, not ${n}.`,
      steps: [`${n} has ${k} digit${k === 1 ? '' : 's'}, so raise each to the power ${k}`, `${terms} = ${vals} = ${s}`, `${s} ${yes ? '=' : '≠'} ${n}`],
      chart: { type: 'bar', title: 'Number against the sum of its digit powers', categories: ['Number', 'Sum of digit powers'], series: [{ name: 'Value', values: [n, s] }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['k = number of digits of n', 'sum = d₁^k + d₂^k + … + dₖ^k', 'Armstrong (narcissistic) if sum = n'],
    body: [
      'An Armstrong number, also called a narcissistic number, equals the sum of its own digits each raised to the power of the number of digits. For 153 there are 3 digits, so 1³ + 5³ + 3³ = 1 + 125 + 27 = 153.',
      'Every single-digit number is trivially Armstrong, since d¹ = d. Beyond those, the Armstrong numbers below 10,000 are 153, 370, 371, 407, 1634, 8208 and 9474. There are none with 2 digits, and the next ones after 9474 are 54748, 92727 and 93084.',
      'The calculator checks your number and then tests every number from 1 up to it, listing all the Armstrong numbers it finds. The upper limit is 1,000,000 to keep it instant.',
    ],
    faq: [
      { q: 'Is 153 an Armstrong number?', a: 'Yes. It has 3 digits, and 1³ + 5³ + 3³ = 1 + 125 + 27 = 153.' },
      { q: 'Is 9474 an Armstrong number?', a: 'Yes. It has 4 digits, and 9⁴ + 4⁴ + 7⁴ + 4⁴ = 6561 + 256 + 2401 + 256 = 9474.' },
      { q: 'Is 123 an Armstrong number?', a: 'No. 1³ + 2³ + 3³ = 1 + 8 + 27 = 36, which is not 123.' },
      { q: 'What are the Armstrong numbers below 10,000?', a: '1 to 9, then 153, 370, 371, 407, 1634, 8208 and 9474.' },
      { q: 'Are there any 2-digit Armstrong numbers?', a: 'No. Only the single digits 1 to 9 exist below 153.' },
    ],
  },
  related: ['happy-number-checker', 'perfect-number-checker', 'digit-sum-digital-root', 'prime-number-checker'],
  examples: [
    // 9^4+4^4+7^4+4^4 = 6561+256+2401+256 = 9474; Armstrong numbers 1..9474: 1-9 (9) + 153,370,371,407,1634,8208,9474 (7) = 16
    { values: { n: 9474 }, expect: { digits: 4, sum: 9474, count: 16 } },
    // 1+125+27 = 153; up to 153: 1-9 and 153 = 10
    { values: { n: 153 }, expect: { digits: 3, sum: 153, count: 10 } },
    // 1+8+27 = 36; up to 123: 1-9 = 9
    { values: { n: 123 }, expect: { digits: 3, sum: 36, count: 9 } },
  ],
});

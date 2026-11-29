import { defineCalculator } from '../../lib/types';

const MAX_DIGITS = 18;
const sumDigits = (s: string) => [...s].reduce((a, d) => a + Number(d), 0);

export default defineCalculator({
  slug: 'digit-sum-digital-root',
  title: 'Digit Sum and Digital Root Calculator',
  category: 'math',
  description: 'Add up the digits of any whole number, find its digital root by repeating the sum, and see whether it is divisible by 3 or 9 using the digit-sum trick.',
  keywords: ['digit sum calculator', 'digital root calculator', 'sum of digits', 'divisibility by 9 rule', 'divisibility by 3 rule', 'casting out nines', 'digital root formula'],
  updated: '2026-11-29',
  inputs: [
    { id: 'n', label: 'Whole number', type: 'text', default: '98765', placeholder: 'e.g. 98765', info: `Digits only, up to ${MAX_DIGITS} of them. Commas, spaces and underscores are ignored, so 1,234,567 works.` },
  ],
  outputs: [
    { id: 'root', label: 'Digital root', format: 'integer', primary: true, info: 'Add the digits, then add the digits of that answer, and repeat until one digit is left.' },
    { id: 'sum', label: 'Digit sum', format: 'integer', info: 'All the digits added together once.' },
    { id: 'count', label: 'Number of digits', format: 'integer', info: 'How many digits the number has, ignoring leading zeros.' },
    { id: 'div', label: 'Divisible by 3 or 9?', format: 'text', info: 'A number is divisible by 3 when its digit sum is, and by 9 when its digit sum is.' },
  ],
  compute: (v) => {
    const raw = String(v.n ?? '').replace(/[,\s_]/g, '');
    if (raw === '') return { root: null };
    if (!/^\d+$/.test(raw)) return { root: null, error: 'Enter digits only, with no decimal point or minus sign.' };
    const s = raw.replace(/^0+(?=\d)/, '');
    if (s.length > MAX_DIGITS) return { root: null, error: `Enter at most ${MAX_DIGITS} digits.` };
    const sum = sumDigits(s);
    const chain: number[] = [sum];
    let r = sum;
    while (r >= 10) {
      r = sumDigits(String(r));
      chain.push(r);
    }
    const by9 = sum % 9 === 0;
    const by3 = sum % 3 === 0;
    const div = by9 ? 'Divisible by 9 (and 3)' : by3 ? 'Divisible by 3, not by 9' : 'Not divisible by 3 or 9';
    const first = `${[...s].join(' + ')} = ${sum}`;
    const steps = [first];
    for (let i = 1; i < chain.length; i++) steps.push(`${[...String(chain[i - 1])].join(' + ')} = ${chain[i]}`);
    steps.push(`Digital root: ${r}. ${by9 ? 'The digit sum is a multiple of 9' : by3 ? 'The digit sum is a multiple of 3 but not 9' : 'The digit sum is not a multiple of 3'}.`);
    return {
      root: r,
      sum,
      count: s.length,
      div,
      chart: {
        type: 'bar' as const,
        title: 'Each digit of the number',
        categories: [...s].map((d, i) => `${d} (#${i + 1})`),
        series: [{ name: 'Digit value', values: [...s].map(Number) }],
        format: { format: 'integer' as const },
      },
      tone: by9 ? 'good' : 'ok',
      badge: `Root ${r}`,
      steps,
      note: s === '0' ? 'Zero has digit sum 0 and digital root 0.' : 'The digital root of a positive number equals 1 + ((n - 1) mod 9), so it is also the remainder after dividing by 9, with 9 in place of 0.',
    };
  },
  content: {
    formula: [
      'Digit sum = sum of all the digits of n',
      'Digital root = repeat the digit sum until one digit is left',
      'Digital root of n > 0 = 1 + ((n - 1) mod 9)',
    ],
    body: [
      'The digit sum adds up the digits of a number: 98765 gives 9 + 8 + 7 + 6 + 5 = 35. The digital root repeats that until a single digit remains: 35 gives 3 + 5 = 8, so the digital root of 98765 is 8.',
      'The digit sum is useful because a number and its digit sum leave the same remainder when divided by 3 or by 9. That is the basis of the divisibility rules: a number is divisible by 3 if its digit sum is, and by 9 if its digit sum is. It is also the idea behind casting out nines, an old way to check arithmetic.',
      'Enter a whole number of up to 18 digits. Leading zeros, commas and spaces are ignored. This tool covers the digit-sum tests for 3 and 9 only. For the exact remainder after division, use a modulo calculator.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '98765: digit sum 35, then 3 + 5 = 8, so the digital root is 8. Since 35 is not divisible by 3, 98765 is not divisible by 3 or 9.',
          '729: digit sum 7 + 2 + 9 = 18, then 1 + 8 = 9, so the digital root is 9. 18 is divisible by 9, so 729 is divisible by 9 (it is 9 x 81).',
        ],
      },
    ],
    faq: [
      { q: 'What is the digital root of 98765?', a: 'It is 8. The digits add to 35, and 3 + 5 = 8.' },
      { q: 'Is 729 divisible by 9?', a: 'Yes. Its digit sum is 7 + 2 + 9 = 18, which is divisible by 9, and its digital root is 9.' },
      { q: 'What is the digital root of a multiple of 9?', a: 'Always 9 for a positive multiple of 9, such as 18, 81 or 729. Zero is the only multiple of 9 with digital root 0.' },
      { q: 'Does the digit sum test work for 6 or 12?', a: 'Not on its own. A number divisible by 6 must also be even. The digit-sum shortcut here only tests divisibility by 3 and 9.' },
    ],
    sources: [
      { label: 'Divisibility rules for 3 and 9 follow from 10 leaving remainder 1 when divided by 9, so each digit counts once toward the remainder.' },
    ],
  },
  related: ['modulo-calculator', 'prime-number-checker', 'gcf-lcm'],
  examples: [
    // 9+8+7+6+5 = 35; 3+5 = 8; 35 not divisible by 3
    { values: { n: '98765' }, expect: { sum: 35, root: 8, count: 5, div: 'Not divisible by 3 or 9' } },
    // 7+2+9 = 18; 1+8 = 9
    { values: { n: '729' }, expect: { sum: 18, root: 9, count: 3, div: 'Divisible by 9 (and 3)' } },
    // 1+2+3 = 6: divisible by 3 only
    { values: { n: '1,23' }, expect: { sum: 6, root: 6, div: 'Divisible by 3, not by 9' } },
    { values: { n: '0' }, expect: { sum: 0, root: 0, count: 1 } },
    { values: { n: '12.5' }, expect: { error: 'Enter digits only, with no decimal point or minus sign.' } },
  ],
});

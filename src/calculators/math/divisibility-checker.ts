import { defineCalculator } from '../../lib/types';

const DIVISORS = [2, 3, 4, 5, 6, 8, 9, 10, 11];

const RULES: Record<number, string> = {
  2: 'ends in 0, 2, 4, 6 or 8',
  3: 'digit sum divisible by 3',
  4: 'last two digits divisible by 4',
  5: 'ends in 0 or 5',
  6: 'divisible by both 2 and 3',
  8: 'last three digits divisible by 8',
  9: 'digit sum divisible by 9',
  10: 'ends in 0',
  11: 'alternating digit sum divisible by 11',
};

export default defineCalculator({
  slug: 'divisibility-checker',
  title: 'Divisibility Checker: Divisible by 2 to 11?',
  category: 'math',
  description: 'Check whether a whole number is divisible by 2, 3, 4, 5, 6, 8, 9, 10 and 11, with the remainder, digit sum and the divisibility rule for each.',
  keywords: ['divisibility checker', 'divisibility rules', 'is divisible by', 'divisible by 3 calculator', 'divisible by 11 rule', 'digit sum'],
  updated: '2026-11-30',
  inputs: [
    { id: 'n', label: 'Whole number', type: 'number', default: 123456, min: 0, max: 999999999999999, step: 1, info: 'A whole number up to 15 digits.' },
  ],
  outputs: [
    { id: 'divisibleBy', label: 'Divisible by', format: 'text', primary: true, info: 'Every divisor from 2 to 11 (except 7) that divides the number with no remainder.' },
    { id: 'notDivisibleBy', label: 'Not divisible by', format: 'text', info: 'The divisors from 2 to 11 (except 7) that leave a remainder.' },
    { id: 'digitSum', label: 'Digit sum', format: 'integer', info: 'The digits added together. Used for the rules for 3 and 9.' },
    { id: 'altSum', label: 'Alternating digit sum', format: 'integer', info: 'Digits added and subtracted in turn, starting with plus on the last digit. Used for the rule for 11.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { divisibleBy: null, note: 'Enter a whole number.' };
    if (!Number.isInteger(n) || n < 0) return { divisibleBy: null, error: 'Use a whole number that is 0 or more.' };
    if (n > 999999999999999) return { divisibleBy: null, error: 'Number must have at most 15 digits.' };
    const digits = String(n).split('').reverse().map(Number);
    const digitSum = digits.reduce((a, b) => a + b, 0);
    const altSum = digits.reduce((a, d, i) => a + (i % 2 === 0 ? d : -d), 0);
    const yes = DIVISORS.filter((d) => n % d === 0);
    const no = DIVISORS.filter((d) => n % d !== 0);
    return {
      divisibleBy: yes.length ? yes.join(', ') : 'None of 2 to 11',
      notDivisibleBy: no.length ? no.join(', ') : 'None',
      digitSum,
      altSum,
      tone: yes.length ? 'good' : 'ok',
      badge: `${yes.length} of ${DIVISORS.length}`,
      chart: {
        type: 'bar',
        title: 'Remainder when divided by each number',
        categories: DIVISORS.map(String),
        series: [{ name: 'Remainder', values: DIVISORS.map((d) => n % d) }],
        format: { format: 'integer' },
      },
      steps: [
        `Digit sum = ${digits.slice().reverse().join(' + ')} = ${digitSum} (rule for 3 and 9)`,
        `Alternating sum from the right = ${altSum} (rule for 11); ${n} mod 11 = ${n % 11}`,
        ...DIVISORS.map((d) => `${d}: ${RULES[d]}. ${n} mod ${d} = ${n % d}, ${n % d === 0 ? 'divisible' : 'not divisible'}`),
      ],
    };
  },
  content: {
    formula: ['Divisible by d when n mod d = 0', 'By 3 or 9: digit sum divisible by 3 or 9', 'By 11: alternating digit sum divisible by 11'],
    body: [
      'A number is divisible by another when dividing leaves no remainder. Divisibility rules let you check small divisors from the digits alone: 2 and 5 and 10 look at the last digit, 4 and 8 look at the last two or three digits, 3 and 9 use the digit sum, and 11 uses the alternating digit sum.',
      'For 123456 the digit sum is 21, which is divisible by 3 but not 9. The last two digits, 56, are divisible by 4 and the last three, 456, by 8, and it is even, so it is also divisible by 6. It is not divisible by 5, 9, 10 or 11.',
      'This checker skips 7, which has no short digit rule, but you can find the remainder for any divisor with the modulo calculator. For the full set of factors, try prime factorization or the GCF and LCM calculator.',
    ],
    faq: [
      { q: 'Is 123456 divisible by 3?', a: 'Yes. Its digits add to 1 + 2 + 3 + 4 + 5 + 6 = 21, and 21 is divisible by 3. It is not divisible by 9 because 21 is not.' },
      { q: 'How does the rule for 11 work?', a: 'Add and subtract the digits in turn from the right. For 123456 that is 6 − 5 + 4 − 3 + 2 − 1 = 3, which is not divisible by 11, so neither is the number (123456 mod 11 = 3).' },
      { q: 'What is 990 divisible by?', a: '990 is divisible by 2, 3, 5, 6, 9, 10 and 11, but not by 4 (90 is not a multiple of 4) or 8.' },
    ],
  },
  related: ['gcf-lcm', 'prime-factorization', 'modulo-calculator'],
  examples: [
    // 123456: even; digit sum 21 (div by 3, not 9); 56 / 4 ok; 456 / 8 = 57 ok; alt sum 6-5+4-3+2-1 = 3
    { values: { n: 123456 }, expect: { divisibleBy: '2, 3, 4, 6, 8', notDivisibleBy: '5, 9, 10, 11', digitSum: 21, altSum: 3 } },
    // 990: 90 % 4 = 2; 990 % 8 = 6; digit sum 18; alt sum 0 - 9 + 9 = 0
    { values: { n: 990 }, expect: { divisibleBy: '2, 3, 5, 6, 9, 10, 11', notDivisibleBy: '4, 8', digitSum: 18, altSum: 0 } },
  ],
});

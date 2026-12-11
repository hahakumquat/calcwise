import { defineCalculator } from '../../lib/types';

function digitSquareSum(n: number): number {
  let s = 0;
  for (let x = n; x > 0; x = Math.floor(x / 10)) s += (x % 10) ** 2;
  return s;
}

export default defineCalculator({
  slug: 'happy-number-checker',
  title: 'Happy Number Checker',
  category: 'math',
  description: 'Check if a number is happy: square its digits, add them up and repeat until you reach 1 or fall into a loop. See the full chain, step by step.',
  keywords: ['happy number checker', 'is it a happy number', 'happy number', 'sum of squares of digits', 'unhappy number', 'happy numbers list'],
  updated: '2026-12-11',
  inputs: [{ id: 'n', label: 'Number', type: 'number', default: 19, min: 1, max: 999999999, step: 1, info: 'A positive whole number, up to 999,999,999.' }],
  outputs: [
    { id: 'verdict', label: 'Result', format: 'text', primary: true, info: 'Happy if repeatedly summing the squares of the digits reaches 1, unhappy if it loops forever.' },
    { id: 'steps_count', label: 'Steps to reach the end', format: 'integer', info: 'How many digit-square sums it takes to reach 1 (happy), or to reach a number already seen (unhappy).' },
    { id: 'chain', label: 'Chain', format: 'code', info: 'Every number visited, in order.' },
  ],
  compute: (v) => {
    const n = v.n as number | null;
    if (n === null || n === undefined) return { verdict: null, note: 'Enter a positive whole number.' };
    if (!Number.isInteger(n) || n < 1) return { verdict: null, error: 'Use a whole number that is 1 or more.' };
    if (n > 999999999) return { verdict: null, error: 'Number must be at most 999,999,999.' };
    const chain = [n];
    const seen = new Set<number>([n]);
    let happy = n === 1;
    let loopTo = 0;
    while (!happy) {
      const next = digitSquareSum(chain[chain.length - 1]);
      chain.push(next);
      if (next === 1) { happy = true; break; }
      if (seen.has(next)) { loopTo = next; break; }
      seen.add(next);
    }
    const stepsCount = chain.length - 1;
    const lines = chain.slice(0, -1).map((x, i) => `${String(x).split('').map((d) => `${d}²`).join(' + ')} = ${chain[i + 1]}`);
    return {
      verdict: `${n.toLocaleString('en-US')} is ${happy ? 'happy' : 'unhappy'}`,
      steps_count: stepsCount,
      chain: chain.join(' → '),
      tone: happy ? 'good' : 'ok',
      badge: happy ? 'Happy' : 'Unhappy',
      note: happy ? `The chain reaches 1 after ${stepsCount} step${stepsCount === 1 ? '' : 's'}.` : `The chain loops back to ${loopTo} without ever reaching 1.`,
      steps: happy && stepsCount === 0 ? ['1 is happy by definition'] : lines,
      chart: { type: 'bar', title: 'Value at each step of the chain', categories: chain.map((_, i) => (i === 0 ? 'Start' : `Step ${i}`)), series: [{ name: 'Value', values: chain }], format: { format: 'integer' } },
    };
  },
  content: {
    formula: ['next(n) = sum of the squares of the digits of n', 'happy: repeating next() reaches 1;  unhappy: it enters a loop that contains 4'],
    body: [
      'Take any positive whole number, square each of its digits and add the squares together. Repeat with the result. If you eventually reach 1, the number is happy. If you never do, the sequence gets stuck in a loop and the number is unhappy.',
      'Every unhappy number ends up in the same loop: 4, 16, 37, 58, 89, 145, 42, 20, and back to 4. The calculator follows the chain and stops when it reaches 1 or sees a number for the second time.',
      'The first happy numbers are 1, 7, 10, 13, 19, 23, 28, 31, 32 and 44. Because a number up to 999,999,999 has at most 9 digits, the first step never gives more than 729, so the chain is always short.',
    ],
    faq: [
      { q: 'Is 19 a happy number?', a: 'Yes. 1² + 9² = 82, 8² + 2² = 68, 6² + 8² = 100, 1² + 0² + 0² = 1. That is 4 steps.' },
      { q: 'Is 7 a happy number?', a: 'Yes. 7 → 49 → 97 → 130 → 10 → 1, which takes 5 steps.' },
      { q: 'Is 4 a happy number?', a: 'No. 4 → 16 → 37 → 58 → 89 → 145 → 42 → 20 → 4 loops forever without reaching 1.' },
      { q: 'Is 1 a happy number?', a: 'Yes. It is already 1, so it takes 0 steps.' },
      { q: 'What is the unhappy loop?', a: 'Every unhappy number ends in the cycle 4, 16, 37, 58, 89, 145, 42, 20.' },
    ],
  },
  related: ['digit-sum-digital-root', 'collatz-steps', 'prime-number-checker', 'perfect-number-checker'],
  examples: [
    // 19 -> 1+81=82 -> 64+4=68 -> 36+64=100 -> 1
    { values: { n: 19 }, expect: { steps_count: 4 } },
    // 7 -> 49 -> 16+81=97 -> 81+49=130 -> 1+9+0=10 -> 1
    { values: { n: 7 }, expect: { steps_count: 5 } },
    // 4 -> 16 -> 37 -> 58 -> 89 -> 145 -> 42 -> 20 -> 4 (repeat)
    { values: { n: 4 }, expect: { steps_count: 8 } },
    { values: { n: 1 }, expect: { steps_count: 0 } },
  ],
});

import { defineCalculator, type ComputeResult } from '../../lib/types';
import { num } from '../../lib/math';

const MAX_START = 1_000_000_000;
const MAX_STEPS = 10_000;
const f = (n: number) => n.toLocaleString('en-US');

export default defineCalculator({
  slug: 'collatz-steps',
  title: 'Collatz Conjecture Steps Calculator',
  category: 'math',
  description: 'Count the steps a number takes to reach 1 under the Collatz 3n+1 rule, find the highest value reached and see the first 30 terms with a chart.',
  keywords: ['collatz conjecture calculator', '3n+1 calculator', 'collatz steps', 'hailstone sequence', 'collatz sequence generator', 'syracuse problem'],
  updated: '2026-11-29',
  inputs: [
    { id: 'n', label: 'Starting number', type: 'number', default: 27, min: 1, max: MAX_START, step: 1, info: 'A whole number from 1 to 1,000,000,000. Try your birthday written as digits.' },
  ],
  outputs: [
    { id: 'count', label: 'Steps to reach 1', format: 'integer', primary: true, info: 'How many times you apply the rule (halve if even, triple and add one if odd) before reaching 1.' },
    { id: 'peak', label: 'Highest value reached', format: 'integer', info: 'The largest number in the sequence, including the start.' },
    { id: 'terms', label: 'First 30 terms', format: 'code', info: 'The sequence from your starting number, up to 30 terms.' },
  ],
  compute: (v) => {
    const n0 = num(v.n);
    if (n0 === null) return { count: null };
    if (!Number.isInteger(n0) || n0 < 1 || n0 > MAX_START) return { count: null, error: `Enter a whole number from 1 to ${f(MAX_START)}.` };
    let n = n0;
    let steps = 0;
    let peak = n;
    const path: number[] = [n];
    while (n !== 1 && steps < MAX_STEPS) {
      n = n % 2 === 0 ? n / 2 : 3 * n + 1;
      steps++;
      if (n > peak) peak = n;
      path.push(n);
    }
    const capped = n !== 1;
    const first = path.slice(0, 30);
    const stride = Math.max(1, Math.ceil(path.length / 120));
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < path.length; i += stride) {
      xs.push(i);
      ys.push(path[i]);
    }
    const result: Record<string, unknown> = {
      count: steps,
      peak,
      terms: first.join(', ') + (path.length > 30 ? ', …' : ''),
      tone: capped ? 'warn' : steps <= 20 ? 'good' : 'ok',
      badge: capped ? 'Stopped at 10,000 steps' : `${f(steps)} steps`,
      note: capped
        ? `The sequence had not reached 1 after ${f(MAX_STEPS)} steps, so the calculator stopped. The Collatz conjecture says it always reaches 1, but this is unproven.`
        : `${f(n0)} reaches 1 in ${f(steps)} steps and peaks at ${f(peak)}. The Collatz conjecture says every positive integer does this, but nobody has proved it.`,
      chart: {
        type: 'line',
        title: 'The sequence (value at each step)',
        x: xs,
        xLabel: 'Step',
        yLabel: 'Value',
        series: [{ name: 'Value', values: ys }],
      },
      steps: [
        'Rule: if n is even, n ÷ 2; if n is odd, 3n + 1. Stop at 1.',
        `Start = ${f(n0)}`,
        `Steps = ${f(steps)}${capped ? ' (cap reached)' : ''}`,
        `Peak = ${f(peak)}`,
      ],
    };
    return result as ComputeResult;
  },
  content: {
    formula: ['If n is even: n → n ÷ 2', 'If n is odd: n → 3n + 1', 'Repeat until n = 1; steps = number of moves'],
    body: [
      'The Collatz conjecture, also called the 3n + 1 problem, starts with any positive whole number. If it is even, halve it. If it is odd, triple it and add 1. Repeat. The conjecture says you always end at 1. Computers have checked it for enormous numbers, but no one has proved it, so it remains an open problem.',
      'Example: 6 goes 6, 3, 10, 5, 16, 8, 4, 2, 1. That is 8 steps with a peak of 16. The number 27 is a famous case: it takes 111 steps and climbs to 9,232 before falling to 1.',
      'Enter any number from 1 to 1,000,000,000. The calculator stops at 10,000 steps as a safety limit, which no number in this range reaches. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How many steps does 27 take?', a: '27 takes 111 steps to reach 1 and peaks at 9,232.' },
      { q: 'How many steps does 6 take?', a: '6, 3, 10, 5, 16, 8, 4, 2, 1 is 8 steps, with a peak of 16.' },
      { q: 'Is the Collatz conjecture proven?', a: 'No. It has been checked by computer for very large starting values but there is no proof that every positive integer reaches 1.' },
      { q: 'What happens at 1?', a: 'The rule would give 1 → 4 → 2 → 1, a loop, so the count stops when the sequence first reaches 1. The number 1 itself takes 0 steps.' },
      { q: 'Why is it called a hailstone sequence?', a: 'The values rise and fall unpredictably, like hailstones in a cloud, before dropping to 1.' },
    ],
    sources: [{ label: 'Wikipedia: Collatz conjecture', url: 'https://en.wikipedia.org/wiki/Collatz_conjecture' }],
  },
  related: ['prime-factorization', 'fibonacci', 'sequence-calculator', 'modulo-calculator'],
  examples: [
    // 6,3,10,5,16,8,4,2,1: 8 steps, peak 16
    { values: { n: 6 }, expect: { count: 8, peak: 16, terms: '6, 3, 10, 5, 16, 8, 4, 2, 1' }, tolerance: 0 },
    // classic: 27 takes 111 steps, peak 9232
    { values: { n: 27 }, expect: { count: 111, peak: 9232 }, tolerance: 0 },
    // 97 takes 118 steps, peak 9232
    { values: { n: 97 }, expect: { count: 118, peak: 9232 }, tolerance: 0 },
    { values: { n: 1 }, expect: { count: 0, peak: 1 }, tolerance: 0 },
  ],
});
